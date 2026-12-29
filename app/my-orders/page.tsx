import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer, getRequestUser } from "@/lib/supabase-server";
import { formatINR } from "@/lib/types";
import ProfileForm from "@/components/ProfileForm";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Orders", robots: { index: false } };

export default async function MyOrdersPage() {
  const db = await supabaseServer();
  if (!db) return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <h1 className="font-display text-2xl">My Orders</h1>
      <p className="mt-3 text-sm text-cocoa/75">Login is not configured yet, so orders cannot be shown.
      Once the store connects Supabase and enables Google / mobile OTP login, your orders will appear here after you login.</p>
      <Link href="/shop" className="btn-primary mt-5">Continue shopping</Link>
    </div>
  );
  const user = await getRequestUser();
  if (!user) redirect("/login?next=/my-orders");
  // RLS: a customer can read only their own orders (orders.user_id = auth.uid()).
  const { data: orders } = await db.from("orders")
    .select("order_code,status,payment_status,total_paise,shipping_paise,created_at,city,state,order_items(product_code,product_name,size,colour,quantity,unit_price_paise)")
    .order("created_at", { ascending: false });
  const { data: profile } = await db.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const name = profile?.full_name || user.user_metadata?.full_name || user.email || user.phone || "there";
  return (
    <div className="fade-in mx-auto max-w-3xl pt-8">
      <h1 className="font-display text-3xl">My Orders</h1>
      <p className="mt-1 text-sm text-cocoa/65">Namaste, {name}. Only your orders are shown here.</p>
      {(!orders || orders.length === 0) ? (
        <div className="card mt-6 p-8 text-center text-cocoa/70">
          No orders yet. <Link href="/shop" className="font-semibold text-gold">Shop the collection →</Link>
        </div>
      ) : orders.map((o: any) => (
        <div key={o.order_code} className="card mt-4 p-5 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <p><b>{o.order_code}</b> · {new Date(o.created_at).toLocaleDateString("en-IN")} · {o.city}, {o.state}</p>
            <p className="font-display text-lg">{formatINR(o.total_paise)}</p>
          </div>
          <ul className="mt-2">{(o.order_items ?? []).map((i: any, x: number) => (
            <li key={x}>{i.product_code} {i.product_name} · Size {i.size}{i.colour ? ` · ${i.colour}` : ""} × {i.quantity} · {formatINR(i.unit_price_paise)}</li>))}
          </ul>
          <p className="mt-2">Status: <b>{o.status}</b> · Payment: <b>{o.payment_status}</b> · Shipping {o.shipping_paise === 0 ? "FREE" : formatINR(o.shipping_paise)}</p>
        </div>
      ))}
      <ProfileForm userId={user.id} initial={profile ?? { full_name: user.user_metadata?.full_name ?? "", phone: user.phone?.replace(/^\+91/, "") ?? "" }} />
    </div>
  );
}
