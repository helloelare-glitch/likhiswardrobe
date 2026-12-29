"use client";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { formatINR, ORDER_STATUSES, SIZES } from "@/lib/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = url && anon ? createClient(url, anon) : null;

export default function AdminClient() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [msg, setMsg] = useState("");
  const [dash, setDash] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]); const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]); const [orderSearch, setOrderSearch] = useState(""); const [orderFilter, setOrderFilter] = useState("All");
  const [settings, setSettings] = useState<any>({}); const [pages, setPages] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => { supabase?.auth.getSession().then(({ data }) => setToken(data.session?.access_token ?? null)); }, []);
  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }, [token]);
  const load = useCallback(async () => {
    if (!token) return;
    try {
      if (tab === "dashboard") setDash(await api("/api/admin?resource=dashboard"));
      if (tab === "products") { const d = await api("/api/admin?resource=products"); setProducts(d.products); setCategories(d.categories); }
      if (tab === "orders") setOrders((await api("/api/admin?resource=orders")).orders);
      if (tab === "settings") { const d = await api("/api/admin?resource=settings"); setSettings(d.settings); setPages(d.pages); }
      setMsg("");
    } catch (e: any) { setMsg(e.message); }
  }, [token, tab, api]);
  useEffect(() => { load(); }, [load]);

  if (!supabase) return <div className="card mt-8 p-8"><h1 className="font-display text-2xl">Admin</h1>
    <p className="mt-3 text-sm text-cocoa/75">Supabase is not configured yet, so admin login is unavailable. Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code> and <code>ADMIN_EMAILS</code> (see README), run the migration + seed, then sign in here. The storefront preview stays read-only until then.</p></div>;

  if (!token) return (
    <form className="card mx-auto mt-10 max-w-md space-y-4 p-8" onSubmit={async (e) => {
      e.preventDefault();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message); else setToken(data.session?.access_token ?? null);
    }}>
      <h1 className="font-display text-2xl">Admin login</h1>
      <div><label className="label">Email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <div><label className="label">Password</label><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
      {msg && <p className="rounded-xl bg-rose/20 px-4 py-3 text-sm">{msg}</p>}
      <button className="btn-primary w-full">Sign in</button>
      <p className="text-xs text-cocoa/55">Only allowlisted admin emails (ADMIN_EMAILS / admin_users) can access the dashboard.</p>
    </form>
  );

  const act = async (body: any, ok: string) => { try { await api("/api/admin", { method: "POST", body: JSON.stringify(body) }); setMsg(ok); load(); } catch (e: any) { setMsg(e.message); } };
  const maxTrend = Math.max(1, ...(dash?.monthlyTrend ?? []).map((m: any) => m.revenuePaise));
  const filteredOrders = orders.filter((o) =>
    (orderFilter === "All" || o.status === orderFilter || o.payment_status === orderFilter) &&
    JSON.stringify(o).toLowerCase().includes(orderSearch.toLowerCase()));

  return (
    <div className="pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Admin Dashboard</h1>
        <button className="btn-outline" onClick={async () => { await supabase.auth.signOut(); setToken(null); }}>Sign out</button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {["dashboard", "products", "orders", "settings"].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 text-sm font-semibold capitalize ${tab === t ? "bg-cocoa text-ivory" : "border border-beige bg-ivory"}`}>{t}</button>
        ))}
      </div>
      {msg && <p className="mt-4 rounded-xl bg-blush/70 px-4 py-3 text-sm">{msg}</p>}

      {tab === "dashboard" && dash && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[["Total sales", formatINR(dash.totalSalesPaise)], ["Total paid orders", dash.totalOrders], ["Today's orders", dash.todayOrders],
              ["This month revenue", formatINR(dash.monthlyRevenuePaise)], ["Pending orders", dash.pendingOrders], ["Delivered", dash.completedOrders]
            ].map(([k, v]) => <div key={k as string} className="card p-5"><p className="label">{k}</p><p className="font-display text-2xl">{v}</p></div>)}
          </div>
          <div className="card p-6"><h2 className="font-display text-xl">Monthly revenue</h2>
            {dash.monthlyTrend.length === 0 ? <p className="mt-2 text-sm text-cocoa/60">No paid orders yet — chart fills from real orders only.</p> :
            <div className="mt-4 flex items-end gap-3">{dash.monthlyTrend.map((m: any) => (
              <div key={m.month} className="flex-1 text-center"><div className="mx-auto w-full max-w-14 rounded-t-lg bg-gold/80" style={{ height: `${Math.max(8, (m.revenuePaise / maxTrend) * 140)}px` }} />
              <p className="mt-1 text-[11px] text-cocoa/60">{m.month}<br />{formatINR(m.revenuePaise)}</p></div>))}</div>}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card p-6"><h2 className="font-display text-xl">Best sellers</h2>
              {dash.bestSellers.length === 0 ? <p className="mt-2 text-sm text-cocoa/60">No sales yet.</p> :
              <ul className="mt-3 space-y-2 text-sm">{dash.bestSellers.map((b: any) => <li key={b.code} className="flex justify-between"><span>{b.code} · {b.name}</span><b>{b.qty} sold</b></li>)}</ul>}</div>
            <div className="card p-6"><h2 className="font-display text-xl">Low stock (≤1)</h2>
              {dash.lowStock.length === 0 ? <p className="mt-2 text-sm text-cocoa/60">Nothing low.</p> :
              <ul className="mt-3 max-h-64 space-y-2 overflow-auto text-sm">{dash.lowStock.map((b: any, i: number) => <li key={i} className="flex justify-between"><span>{b.code} · {b.name} · {b.size}</span><b>{b.stock} left</b></li>)}</ul>}</div>
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="mt-6 space-y-6">
          <div className="card p-5">
            <h2 className="font-display text-xl">Categories</h2>
            <div className="mt-3 flex flex-wrap gap-2">{categories.map((c) => (
              <span key={c.id} className="rounded-full border border-beige bg-cream px-3 py-1.5 text-sm">{c.name}
                <button className="ml-2 text-rose" title="Delete category" onClick={() => confirm(`Delete category ${c.name}? Products must be moved first.`) && act({ action: "deleteCategory", id: c.id }, "Category deleted.")}>✕</button></span>))}
            </div>
            <div className="mt-3 flex gap-2"><input className="input max-w-xs" placeholder="New category name" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
              <button className="btn-primary" onClick={() => newCategory && act({ action: "upsertCategory", category: { name: newCategory } }, "Category added.")}>Add</button></div>
          </div>
          <button className="btn-primary" onClick={() => setEditing({ code: "", name: "", category_id: categories[0]?.id, price_paise: 0, discount_price_paise: null, description: "", fabric: "", is_active: true, is_new_arrival: false, variants: SIZES.map((size) => ({ size, colour: "", stock: 0 })), imageUrls: [] })}>+ Add product</button>
          {editing && <ProductForm key={editing.id ?? "new"} product={editing} categories={categories} token={token}
            onCancel={() => setEditing(null)}
            onSave={async (p: any) => { await act({ action: "upsertProduct", product: p }, "Product saved."); setEditing(null); }} />}
          <div className="card overflow-x-auto p-2"><table className="w-full text-left text-sm">
            <thead><tr className="border-b border-beige text-cocoa/60"><th className="p-3">Code</th><th>Name</th><th>Category</th><th>MRP</th><th>Sale</th><th>Stock</th><th>Active</th><th></th></tr></thead>
            <tbody>{products.map((p) => (
              <tr key={p.id} className="border-b border-beige/50">
                <td className="p-3 font-semibold">{p.code}</td><td>{p.name}</td><td>{p.categories?.name}</td>
                <td>{formatINR(p.price_paise)}</td><td>{p.discount_price_paise ? formatINR(p.discount_price_paise) : "—"}</td>
                <td>{(p.product_variants ?? []).reduce((a: number, v: any) => a + v.stock - v.reserved, 0)}</td>
                <td>{p.is_active ? "Yes" : "No"}</td>
                <td className="whitespace-nowrap p-3">
                  <button className="font-semibold text-gold" onClick={() => setEditing({ ...p, imageUrls: (p.product_images ?? []).map((i: any) => i.url),
                    variants: SIZES.map((size) => (p.product_variants ?? []).find((v: any) => v.size === size && !v.colour) ?? { size, colour: "", stock: 0 }) })}>Edit</button>
                  <button className="ml-3 font-semibold text-rose" onClick={() => confirm(`Delete ${p.code}? This cannot be undone.`) && act({ action: "deleteProduct", id: p.id }, "Product deleted.")}>Delete</button>
                </td></tr>))}
            </tbody></table></div>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-3">
            <input className="input max-w-sm" placeholder="Search order, name, phone, product…" value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} />
            <select className="input max-w-52" value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)}>
              <option>All</option>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}<option value="paid">Paid</option><option value="pending">Payment pending</option>
            </select>
          </div>
          {filteredOrders.length === 0 && <div className="card p-8 text-center text-cocoa/65">No orders yet. Paid orders will appear here automatically.</div>}
          {filteredOrders.map((o) => (
            <div key={o.id} className="card p-5 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <p><b>{o.order_code}</b> · {new Date(o.created_at).toLocaleString("en-IN")} · <span className="font-semibold">{o.payment_status}</span></p>
                <p className="font-display text-lg">{formatINR(o.total_paise)}</p>
              </div>
              <p className="mt-2">{o.customer_name} · {o.mobile}{o.whatsapp ? ` · WhatsApp ${o.whatsapp}` : ""}</p>
              <p className="text-cocoa/65">{o.address}, {o.city}, {o.state} — {o.pin_code}</p>
              <ul className="mt-2">{(o.order_items ?? []).map((i: any, x: number) => <li key={x}>{i.product_code} {i.product_name} · Size {i.size}{i.colour ? ` · ${i.colour}` : ""} × {i.quantity} · {formatINR(i.unit_price_paise)}</li>)}</ul>
              <label className="label mt-4">Order status</label>
              <select className="input max-w-56" value={o.status} onChange={(e) => act({ action: "updateOrderStatus", id: o.id, status: e.target.value }, `Order ${o.order_code} → ${e.target.value}.`)}>
                {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === "settings" && (
        <div className="mt-6 space-y-6">
          <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault();
            act({ action: "updateSettings", settings: {
              shipping_charge_paise: settings.shipping_charge_paise === "" || settings.shipping_charge_paise == null ? null : Math.round(Number(settings.shipping_charge_paise) * 100),
              whatsapp_number: settings.whatsapp_number || null, announcement: settings.announcement || null } }, "Settings saved."); }}>
            <h2 className="font-display text-xl">Store settings</h2>
            <div><label className="label">Shipping charge (₹) — blank = not confirmed, checkout blocked</label>
              <input className="input max-w-xs" type="number" min="0" step="1"
                value={settings.shipping_charge_paise == null ? "" : Number(settings.shipping_charge_paise) / 100}
                onChange={(e) => setSettings({ ...settings, shipping_charge_paise: e.target.value === "" ? null : Number(e.target.value) * 100 })} placeholder="[NEEDS CONFIRMATION]" /></div>
            <div><label className="label">WhatsApp number (with country code)</label>
              <input className="input max-w-xs" value={settings.whatsapp_number ?? ""} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} placeholder="91XXXXXXXXXX" /></div>
            <div><label className="label">Announcement bar</label>
              <input className="input" value={settings.announcement ?? ""} onChange={(e) => setSettings({ ...settings, announcement: e.target.value })} placeholder="e.g. ₹100 OFF every piece · Prepaid only" /></div>
            <button className="btn-primary">Save settings</button>
          </form>
          <div className="card space-y-6 p-6"><h2 className="font-display text-xl">Policy pages</h2>
            {["about","contact","shipping","returns","privacy","terms"].map((slug) => {
              const page = pages.find((p) => p.slug === slug) ?? { slug, title: slug, body: "" };
              return <PageEditor key={slug} page={page} onSave={(title: string, body: string) => act({ action: "upsertPage", slug, title, body }, `${slug} page saved.`)} />;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function PageEditor({ page, onSave }: any) {
  const [title, setTitle] = useState(page.title); const [body, setBody] = useState(page.body);
  useEffect(() => { setTitle(page.title); setBody(page.body); }, [page.title, page.body]);
  return <div className="border-t border-beige pt-4">
    <label className="label">{page.slug}</label>
    <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
    <textarea className="input mt-2" rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Leave blank to use the built-in placeholder text." />
    <button className="btn-outline mt-2" onClick={() => onSave(title, body)}>Save {page.slug}</button>
  </div>;
}

function ProductForm({ product, categories, token, onSave, onCancel }: any) {
  const [p, setP] = useState<any>({ ...product });
  const [uploadMsg, setUploadMsg] = useState("");
  const set = (k: string, v: any) => setP({ ...p, [k]: v });
  return (
    <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); onSave(p); }}>
      <h2 className="font-display text-xl">{p.id ? `Edit ${p.code}` : "Add product"}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label">Product code *</label><input className="input" value={p.code} onChange={(e) => set("code", e.target.value)} required /></div>
        <div className="sm:col-span-2"><label className="label">Name *</label><input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} required /></div>
        <div><label className="label">Category</label><select className="input" value={p.category_id ?? ""} onChange={(e) => set("category_id", e.target.value)}>
          {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className="label">MRP (₹) *</label><input className="input" type="number" min="1" value={p.price_paise ? p.price_paise / 100 : ""} onChange={(e) => set("price_paise", Math.round(Number(e.target.value) * 100))} required /></div>
        <div><label className="label">Sale price (₹, blank = none)</label><input className="input" type="number" min="1" value={p.discount_price_paise ? p.discount_price_paise / 100 : ""} onChange={(e) => set("discount_price_paise", e.target.value === "" ? null : Math.round(Number(e.target.value) * 100))} /></div>
        <div><label className="label">Fabric (only if known)</label><input className="input" value={p.fabric ?? ""} onChange={(e) => set("fabric", e.target.value)} /></div>
      </div>
      <div><label className="label">Description</label><textarea className="input" rows={3} value={p.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
      <div><label className="label">Stock by size (0 = sold out)</label>
        <div className="flex flex-wrap gap-3">{p.variants.map((v: any, i: number) => (
          <label key={v.size} className="text-sm">{v.size} <input type="number" min="0" className="input !w-20" value={v.stock}
            onChange={(e) => { const vs = [...p.variants]; vs[i] = { ...vs[i], stock: Number(e.target.value) }; set("variants", vs); }} /></label>))}
        </div></div>
      <div><label className="label">Images (upload, or paste URLs one per line)</label>
        <input type="file" accept="image/*" multiple className="text-sm" onChange={async (e) => {
          const files = [...(e.target.files ?? [])]; const urls = [...(p.imageUrls ?? [])];
          for (const file of files) {
            const fd = new FormData(); fd.append("file", file);
            const res = await fetch("/api/admin/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
            const d = await res.json(); if (res.ok) urls.push(d.url); else setUploadMsg(d.error);
          }
          set("imageUrls", urls); if (files.length) setUploadMsg("Image uploaded — remember to Save product.");
        }} />
        {uploadMsg && <p className="mt-1 text-xs text-cocoa/65">{uploadMsg}</p>}
        <textarea className="input mt-2" rows={2} value={(p.imageUrls ?? []).join("\n")} onChange={(e) => set("imageUrls", e.target.value.split("\n"))} />
      </div>
      <div className="flex flex-wrap gap-5 text-sm">
        <label><input type="checkbox" checked={p.is_active !== false} onChange={(e) => set("is_active", e.target.checked)} /> Active (visible in shop)</label>
        <label><input type="checkbox" checked={!!p.is_new_arrival} onChange={(e) => set("is_new_arrival", e.target.checked)} /> New Arrival</label>
      </div>
      <div className="flex gap-3"><button className="btn-primary">Save product</button><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
