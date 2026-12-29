import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseService } from "@/lib/supabase";
import { ORDER_STATUSES } from "@/lib/types";
export const dynamic = "force-dynamic";

async function guard(req: NextRequest) {
  const admin = await requireAdmin(req);
  const db = supabaseService();
  if (!admin || !db) return null;
  return { admin, db };
}
const deny = () => NextResponse.json({ error: "Admin access required. Sign in with an allowlisted admin email." }, { status: 401 });

export async function GET(req: NextRequest) {
  const g = await guard(req); if (!g) return deny();
  const { db } = g;
  const resource = req.nextUrl.searchParams.get("resource") ?? "dashboard";
  if (resource === "products") {
    const { data } = await db.from("products")
      .select("*,categories(name),product_images(id,url,sort_order),product_variants(id,size,colour,stock,reserved)")
      .order("code");
    const { data: categories } = await db.from("categories").select("*").order("sort_order");
    return NextResponse.json({ products: data ?? [], categories: categories ?? [] });
  }
  if (resource === "orders") {
    const { data } = await db.from("orders")
      .select("*,order_items(product_code,product_name,size,colour,quantity,unit_price_paise)")
      .order("created_at", { ascending: false }).limit(500);
    return NextResponse.json({ orders: data ?? [] });
  }
  if (resource === "settings") {
    const { data } = await db.from("settings").select("key,value");
    const { data: pages } = await db.from("site_pages").select("slug,title,body").order("slug");
    return NextResponse.json({ settings: Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value])), pages: pages ?? [] });
  }
  // dashboard statistics — real DB records only
  const { data: orders } = await db.from("orders").select("total_paise,payment_status,status,created_at,order_items(product_code,product_name,quantity)");
  const paid = (orders ?? []).filter((o: any) => o.payment_status === "paid" && o.status !== "Cancelled");
  const now = new Date(); const today = now.toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const sum = (list: any[]) => list.reduce((a, o) => a + o.total_paise, 0);
  const best: Record<string, { code: string; name: string; qty: number }> = {};
  for (const o of paid) for (const i of o.order_items ?? []) {
    best[i.product_code] ??= { code: i.product_code, name: i.product_name, qty: 0 };
    best[i.product_code].qty += i.quantity;
  }
  const monthly: Record<string, number> = {};
  for (const o of paid) { const m = String(o.created_at).slice(0, 7); monthly[m] = (monthly[m] ?? 0) + o.total_paise; }
  const { data: variants } = await db.from("product_variants").select("size,colour,stock,reserved,products(code,name,is_active)").order("stock").limit(200);
  const lowStock = (variants ?? []).filter((v: any) => v.products?.is_active && v.stock - v.reserved <= 1)
    .map((v: any) => ({ code: v.products.code, name: v.products.name, size: v.size, stock: v.stock - v.reserved }));
  return NextResponse.json({
    totalSalesPaise: sum(paid), totalOrders: paid.length,
    todayOrders: paid.filter((o: any) => String(o.created_at).startsWith(today)).length,
    monthlyRevenuePaise: sum(paid.filter((o: any) => String(o.created_at).startsWith(month))),
    pendingOrders: (orders ?? []).filter((o: any) => o.payment_status === "paid" && !["Delivered", "Cancelled"].includes(o.status)).length,
    completedOrders: (orders ?? []).filter((o: any) => o.status === "Delivered").length,
    bestSellers: Object.values(best).sort((a, b) => b.qty - a.qty).slice(0, 10),
    lowStock: lowStock.slice(0, 20),
    monthlyTrend: Object.entries(monthly).sort().slice(-12).map(([m, v]) => ({ month: m, revenuePaise: v })),
  });
}

export async function POST(req: NextRequest) {
  const g = await guard(req); if (!g) return deny();
  const { db } = g;
  const body = await req.json().catch(() => ({}));
  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  try {
    switch (body.action) {
      case "upsertProduct": {
        const p = body.product;
        if (!p?.code || !p?.name || !p?.category_id || !(p.price_paise > 0))
          return NextResponse.json({ error: "Code, name, category and MRP are required." }, { status: 400 });
        if (p.discount_price_paise != null && !(p.discount_price_paise > 0 && p.discount_price_paise < p.price_paise))
          return NextResponse.json({ error: "Sale price must be lower than MRP." }, { status: 400 });
        const row = { code: p.code.toUpperCase(), name: p.name, slug: p.slug || `${slugify(p.name)}-${p.code.toLowerCase()}`,
          category_id: p.category_id, price_paise: p.price_paise, discount_price_paise: p.discount_price_paise ?? null,
          weight_grams: Math.max(50, Math.min(10000, Math.round(p.weight_grams ?? 500))),
          description: p.description ?? "", fabric: p.fabric ?? "", is_active: p.is_active !== false,
          is_new_arrival: !!p.is_new_arrival, is_sale: p.discount_price_paise != null, updated_at: new Date().toISOString() };
        const { data, error } = p.id
          ? await db.from("products").update(row).eq("id", p.id).select("id").single()
          : await db.from("products").insert(row).select("id").single();
        if (error) throw error;
        const submitted = (p.variants ?? []).filter((v: any) => v.size?.trim());
        for (const v of submitted)
          await db.from("product_variants").upsert(
            { product_id: data.id, size: v.size.trim(), colour: (v.colour ?? "").trim(), stock: Math.max(0, v.stock | 0) },
            { onConflict: "product_id,size,colour" });
        // Remove variants the admin deleted in the form (keep row if it has
        // reservations/history that blocks deletion — zero its stock instead).
        const { data: existingVariants } = await db.from("product_variants").select("id,size,colour").eq("product_id", data.id);
        for (const ev of existingVariants ?? []) {
          if (!submitted.some((v: any) => v.size.trim() === ev.size && (v.colour ?? "").trim() === ev.colour)) {
            const { error: delErr } = await db.from("product_variants").delete().eq("id", ev.id);
            if (delErr) await db.from("product_variants").update({ stock: 0 }).eq("id", ev.id);
          }
        }
        if (Array.isArray(p.imageUrls)) {
          await db.from("product_images").delete().eq("product_id", data.id);
          for (const [i, url] of p.imageUrls.filter(Boolean).entries())
            await db.from("product_images").insert({ product_id: data.id, url, sort_order: i });
        }
        return NextResponse.json({ ok: true, id: data.id });
      }
      case "deleteProduct": {
        const { error } = await db.from("products").delete().eq("id", body.id);
        if (error) throw error;
        return NextResponse.json({ ok: true });
      }
      case "upsertCategory": {
        const c = body.category;
        if (!c?.name) return NextResponse.json({ error: "Category name required." }, { status: 400 });
        const row = { name: c.name, slug: slugify(c.name), sort_order: c.sort_order ?? 99 };
        const { error } = c.id ? await db.from("categories").update(row).eq("id", c.id) : await db.from("categories").insert(row);
        if (error) throw error;
        return NextResponse.json({ ok: true });
      }
      case "deleteCategory": {
        const { error } = await db.from("categories").delete().eq("id", body.id);
        if (error) throw error;
        return NextResponse.json({ ok: true });
      }
      case "updateOrderStatus": {
        if (!ORDER_STATUSES.includes(body.status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
        const { data: order } = await db.from("orders").select("id,status,payment_status,stock_state").eq("id", body.id).maybeSingle();
        if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
        await db.from("orders").update({ status: body.status, updated_at: new Date().toISOString() }).eq("id", body.id);
        // Cancelling a paid, stock-confirmed order restores stock exactly once.
        if (body.status === "Cancelled" && order.stock_state === "confirmed") {
          const { data: claimed } = await db.from("orders").update({ stock_state: "restored" })
            .eq("id", body.id).eq("stock_state", "confirmed").select("id").maybeSingle();
          if (claimed) {
            const { data: items } = await db.from("order_items").select("variant_id,quantity").eq("order_id", body.id);
            for (const i of items ?? []) if (i.variant_id) await db.rpc("restore_stock", { p_variant: i.variant_id, p_qty: i.quantity });
          }
        }
        return NextResponse.json({ ok: true });
      }
      case "updateSettings": {
        for (const [key, value] of Object.entries(body.settings ?? {}))
          await db.from("settings").upsert({ key, value: value === "" ? null : value }, { onConflict: "key" });
        return NextResponse.json({ ok: true });
      }
      case "upsertPage": {
        const { error } = await db.from("site_pages").upsert(
          { slug: body.slug, title: body.title, body: body.body, updated_at: new Date().toISOString() }, { onConflict: "slug" });
        if (error) throw error;
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    }
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Admin action failed." }, { status: 500 });
  }
}
