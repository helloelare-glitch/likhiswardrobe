"use client";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { formatINR, ORDER_STATUSES, SIZES } from "@/lib/types";
import { ZONES, ZONE_LABELS, DEFAULT_ZONE_RATES } from "@/lib/shipping";

const supabase = supabaseBrowser();
const ADMIN_EMAIL = "likhiswardrobe@gmail.com";
function nextCode(products: any[]): string {
  const nums = products.map((p) => parseInt(String(p.code).replace(/^LW/i, ""), 10)).filter(Number.isFinite);
  return `LW${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, "0")}`;
}

export default function AdminClient() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState(ADMIN_EMAIL); const [password, setPassword] = useState("");
  const [denied, setDenied] = useState(""); const [userEmail, setUserEmail] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [msg, setMsg] = useState("");
  const [dash, setDash] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]); const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]); const [orderSearch, setOrderSearch] = useState(""); const [orderFilter, setOrderFilter] = useState("All");
  const [settings, setSettings] = useState<any>({}); const [pages, setPages] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setToken(data.session?.access_token ?? null); setUserEmail(data.session?.user?.email ?? ""); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setToken(session?.access_token ?? null); setUserEmail(session?.user?.email ?? "");
    });
    return () => sub.subscription.unsubscribe();
  }, []);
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
      if (tab === "settings") { const d = await api("/api/admin?resource=settings");
        let zoneRates = DEFAULT_ZONE_RATES;
        try { if (d.settings.shipping_zone_rates) zoneRates = { ...DEFAULT_ZONE_RATES, ...JSON.parse(d.settings.shipping_zone_rates) }; } catch {}
        setSettings({ ...d.settings, zoneRates }); setPages(d.pages); }
      setMsg("");
    } catch (e: any) {
      if (String(e.message).includes("Admin access required"))
        setDenied(`Access denied: ${userEmail || "this account"} is not the admin. Please sign out and login with ${ADMIN_EMAIL}.`);
      else setMsg(e.message);
    }
  }, [token, tab, api, userEmail]);
  useEffect(() => { load(); }, [load]);

  if (!supabase) return <div className="card mt-8 p-8"><h1 className="font-display text-2xl">Admin</h1>
    <p className="mt-3 text-sm text-cocoa/75">Supabase is not configured yet, so admin login is unavailable. Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code> and <code>ADMIN_EMAILS</code> (see README), run the migration + seed, then sign in here. The storefront preview stays read-only until then.</p></div>;

  if (!token) return (
    <div className="card mx-auto mt-10 max-w-md space-y-4 p-8">
      <h1 className="font-display text-2xl">Admin login</h1>
      <p className="text-sm text-cocoa/65">Only <b>{ADMIN_EMAIL}</b> can open this dashboard.</p>
      <button className="btn-primary w-full !py-3.5" onClick={async () => {
        const { error } = await supabase.auth.signInWithOAuth({ provider: "google",
          options: { redirectTo: `${window.location.origin}/auth/callback?next=/admin`, queryParams: { login_hint: ADMIN_EMAIL } } });
        if (error) setMsg(`Google login could not start: ${error.message}. Enable the Google provider in Supabase (see README).`);
      }}><span className="mr-2 font-bold">G</span> Continue with Google</button>
      <div className="flex items-center gap-3 text-xs text-cocoa/50"><hr className="flex-1 border-beige" />or email login link<hr className="flex-1 border-beige" /></div>
      <div><label className="label">Admin email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <button className="btn-outline w-full !py-3" onClick={async () => {
        const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(),
          options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/admin` } });
        setMsg(error ? `Could not send login link: ${error.message}` : `Login link sent to ${email}. Open it on this device.`);
      }}>Email me a login link</button>
      <details className="text-sm">
        <summary className="cursor-pointer text-cocoa/65">Use password instead</summary>
        <form className="mt-3 space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) setMsg(error.message); else setToken(data.session?.access_token ?? null);
        }}>
          <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="btn-outline w-full">Sign in with password</button>
        </form>
      </details>
      {msg && <p className="rounded-xl bg-blush/70 px-4 py-3 text-sm">{msg}</p>}
    </div>
  );
  if (denied) return (
    <div className="card mx-auto mt-10 max-w-md space-y-4 p-8 text-center">
      <h1 className="font-display text-2xl">Access denied</h1>
      <p className="text-sm text-cocoa/75">{denied}</p>
      <button className="btn-primary w-full" onClick={async () => { await supabase.auth.signOut(); setToken(null); setDenied(""); }}>Sign out &amp; use admin email</button>
    </div>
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
          <button className="btn-primary" onClick={() => setEditing({ code: nextCode(products), name: "", category_id: categories[0]?.id, price_paise: 0, discount_price_paise: null, weight_grams: 500, description: "", fabric: "", is_active: true, is_new_arrival: true, variants: SIZES.map((size) => ({ size, colour: "", stock: 1 })), imageUrls: [] })}>+ Add product</button>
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
                  <button className="font-semibold text-gold" onClick={() => setEditing({ ...p, imageUrls: [...(p.product_images ?? [])].sort((a: any, b: any) => a.sort_order - b.sort_order).map((i: any) => i.url),
                    variants: (() => { const vs = (p.product_variants ?? []).map((v: any) => ({ size: v.size, colour: v.colour ?? "", stock: v.stock }));
                      for (const size of SIZES) if (!vs.some((v: any) => v.size === size && !v.colour)) vs.push({ size, colour: "", stock: 0 });
                      return vs; })() })}>Edit</button>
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
              shipping_mode: settings.shipping_mode ?? "zone",
              shipping_flat_paise: settings.shipping_flat_paise === "" || settings.shipping_flat_paise == null ? null : Math.round(Number(settings.shipping_flat_paise)),
              shipping_free_above_paise: settings.shipping_free_above_paise === "" || settings.shipping_free_above_paise == null ? null : Math.round(Number(settings.shipping_free_above_paise)),
              shipping_default_weight_grams: settings.shipping_default_weight_grams ?? 500,
              shipping_zone_rates: JSON.stringify(settings.zoneRates ?? DEFAULT_ZONE_RATES),
              whatsapp_number: settings.whatsapp_number || null, announcement: settings.announcement || null } }, "Settings saved. New shipping rates apply at checkout immediately."); }}>
            <h2 className="font-display text-xl">Store settings</h2>
            <div><label className="label">Shipping mode</label>
              <select className="input max-w-sm" value={settings.shipping_mode ?? "zone"} onChange={(e) => setSettings({ ...settings, shipping_mode: e.target.value })}>
                <option value="zone">Zone-wise (DTDC tariff approx.) — recommended</option>
                <option value="flat">One flat charge for all India</option>
              </select></div>
            {(settings.shipping_mode ?? "zone") === "flat" && (
              <div><label className="label">Flat shipping charge (₹)</label>
                <input className="input max-w-xs" type="number" min="0" step="1"
                  value={settings.shipping_flat_paise == null ? "" : Number(settings.shipping_flat_paise) / 100}
                  onChange={(e) => setSettings({ ...settings, shipping_flat_paise: e.target.value === "" ? null : Number(e.target.value) * 100 })} /></div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Free shipping above (₹) — blank = OFF</label>
                <input className="input" type="number" min="0" step="1" placeholder="OFF"
                  value={settings.shipping_free_above_paise == null ? "" : Number(settings.shipping_free_above_paise) / 100}
                  onChange={(e) => setSettings({ ...settings, shipping_free_above_paise: e.target.value === "" ? null : Number(e.target.value) * 100 })} /></div>
              <div><label className="label">Default parcel weight per item (grams)</label>
                <input className="input" type="number" min="50" step="50" value={settings.shipping_default_weight_grams ?? 500}
                  onChange={(e) => setSettings({ ...settings, shipping_default_weight_grams: Number(e.target.value) })} /></div>
            </div>
            {(settings.shipping_mode ?? "zone") === "zone" && (
              <div className="overflow-x-auto">
                <p className="label">Zone rates (₹) — DTDC tariff approx., edit any rate</p>
                <table className="w-full text-left text-sm">
                  <thead><tr className="text-cocoa/60"><th className="py-2 pr-2">Zone</th><th>250g</th><th>500g</th><th>1kg</th><th>2kg</th><th>3kg</th><th>+₹/kg</th></tr></thead>
                  <tbody>{ZONES.map((z) => {
                    const rates = settings.zoneRates ?? DEFAULT_ZONE_RATES;
                    const setRate = (field: string, idx: number | null, val: number) => {
                      const next = JSON.parse(JSON.stringify(rates));
                      if (idx == null) next[z].perKgBeyond = val; else next[z].slabs[idx] = val;
                      setSettings({ ...settings, zoneRates: next });
                    };
                    return <tr key={z} className="border-t border-beige/60">
                      <td className="py-2 pr-2">{ZONE_LABELS[z]}</td>
                      {rates[z].slabs.map((v: number, i: number) => (
                        <td key={i}><input type="number" min="0" className="input !w-20 !px-2 !py-1.5" value={v}
                          onChange={(e) => setRate("slabs", i, Number(e.target.value))} /></td>))}
                      <td><input type="number" min="0" className="input !w-20 !px-2 !py-1.5" value={rates[z].perKgBeyond}
                        onChange={(e) => setRate("perKgBeyond", null, Number(e.target.value))} /></td>
                    </tr>;
                  })}</tbody>
                </table>
                <p className="mt-1 text-xs text-cocoa/55">Most single items ≈ 500g: Chennai ₹50 · Tamil Nadu ₹80 · South ₹90 · Metro ₹150 · Rest of India ₹180 · Jammu/Andaman ₹200.</p>
              </div>
            )}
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
  const [p, setP] = useState<any>({ weight_grams: 500, ...product });
  const [uploadMsg, setUploadMsg] = useState("");
  const [newSize, setNewSize] = useState(""); const [newColour, setNewColour] = useState("");
  const set = (k: string, v: any) => setP((prev: any) => ({ ...prev, [k]: v }));
  const setVariant = (i: number, patch: any) => { const vs = [...p.variants]; vs[i] = { ...vs[i], ...patch }; set("variants", vs); };
  const moveImage = (i: number, dir: number) => {
    const urls = [...(p.imageUrls ?? [])]; const j = i + dir;
    if (j < 0 || j >= urls.length) return;
    [urls[i], urls[j]] = [urls[j], urls[i]]; set("imageUrls", urls);
  };
  return (
    <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); onSave(p); }}>
      <h2 className="font-display text-xl">{p.id ? `Edit ${p.code}` : `Add product ${p.code}`}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label">Product code *</label><input className="input" value={p.code} onChange={(e) => set("code", e.target.value.toUpperCase())} required /></div>
        <div className="sm:col-span-2"><label className="label">Name *</label><input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} required /></div>
        <div><label className="label">Category</label><select className="input" value={p.category_id ?? ""} onChange={(e) => set("category_id", e.target.value)}>
          {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className="label">MRP (₹) *</label>
          <input className="input" type="number" min="1" value={p.price_paise ? p.price_paise / 100 : ""} required
            onChange={(e) => {
              const mrp = Math.round(Number(e.target.value) * 100);
              setP((prev: any) => ({
                ...prev, price_paise: mrp,
                // ₹100 OFF helper: auto sale = MRP − ₹100 unless admin typed a custom sale price
                discount_price_paise: prev.discount_price_paise == null || prev.discount_price_paise === prev.price_paise - 10000
                  ? (mrp > 10000 ? mrp - 10000 : null) : prev.discount_price_paise,
              }));
            }} /></div>
        <div><label className="label">Sale price (₹) — auto MRP − ₹100, editable</label>
          <input className="input" type="number" min="1" value={p.discount_price_paise ? p.discount_price_paise / 100 : ""}
            onChange={(e) => set("discount_price_paise", e.target.value === "" ? null : Math.round(Number(e.target.value) * 100))} />
          {p.price_paise > 10000 && <button type="button" className="mt-1 text-xs font-semibold text-gold"
            onClick={() => set("discount_price_paise", p.price_paise - 10000)}>Set sale = MRP − ₹100 ({formatINR(p.price_paise - 10000)})</button>}</div>
        <div><label className="label">Parcel weight (grams, for shipping)</label>
          <input className="input" type="number" min="50" step="50" value={p.weight_grams ?? 500} onChange={(e) => set("weight_grams", Number(e.target.value))} /></div>
        <div><label className="label">Fabric (only if known)</label><input className="input" value={p.fabric ?? ""} onChange={(e) => set("fabric", e.target.value)} /></div>
      </div>
      <div><label className="label">Description</label><textarea className="input" rows={3} value={p.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
      <div>
        <label className="label">Sizes, colours &amp; stock (0 = sold out)</label>
        <div className="space-y-2">{p.variants.map((v: any, i: number) => (
          <div key={i} className="flex flex-wrap items-center gap-2 text-sm">
            <input className="input !w-24" value={v.size} aria-label="Size" onChange={(e) => setVariant(i, { size: e.target.value })} />
            <input className="input !w-36" value={v.colour ?? ""} placeholder="Colour (optional)" aria-label="Colour" onChange={(e) => setVariant(i, { colour: e.target.value })} />
            <label>Stock <input type="number" min="0" className="input !w-20" value={v.stock} onChange={(e) => setVariant(i, { stock: Number(e.target.value) })} /></label>
            <button type="button" className="font-semibold text-rose" onClick={() => set("variants", p.variants.filter((_: any, x: number) => x !== i))}>Remove</button>
          </div>))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className="input !w-28" placeholder="Size e.g. 3XL" value={newSize} onChange={(e) => setNewSize(e.target.value)} />
          <input className="input !w-36" placeholder="Colour (optional)" value={newColour} onChange={(e) => setNewColour(e.target.value)} />
          <button type="button" className="btn-outline" onClick={() => {
            if (!newSize.trim()) return;
            set("variants", [...p.variants, { size: newSize.trim().toUpperCase(), colour: newColour.trim(), stock: 1 }]);
            setNewSize(""); setNewColour("");
          }}>+ Add size / colour</button>
          <button type="button" className="btn-outline" onClick={() => set("variants", p.variants.map((v: any) => ({ ...v, stock: 0 })))}>Mark all sold out</button>
        </div>
      </div>
      <div>
        <label className="label">Product images (first image shows first in shop)</label>
        {(p.imageUrls ?? []).filter(Boolean).length > 0 && (
          <div className="mb-3 flex flex-wrap gap-3">{(p.imageUrls ?? []).filter(Boolean).map((url: string, i: number) => (
            <div key={`${url}-${i}`} className="w-24 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Product image ${i + 1}`} className="h-28 w-24 rounded-2xl object-cover" />
              <div className="mt-1 flex justify-center gap-2 text-xs font-semibold">
                <button type="button" onClick={() => moveImage(i, -1)} title="Move earlier">←</button>
                <button type="button" onClick={() => moveImage(i, 1)} title="Move later">→</button>
                <button type="button" className="text-rose" onClick={() => set("imageUrls", (p.imageUrls ?? []).filter((_: any, x: number) => x !== i))}>Delete</button>
              </div>
            </div>))}
          </div>
        )}
        <input type="file" accept="image/*" multiple className="text-sm" onChange={async (e) => {
          const files = [...(e.target.files ?? [])]; const urls = [...(p.imageUrls ?? []).filter(Boolean)];
          for (const file of files) {
            const fd = new FormData(); fd.append("file", file);
            const res = await fetch("/api/admin/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
            const d = await res.json(); if (res.ok) urls.push(d.url); else setUploadMsg(d.error);
          }
          set("imageUrls", urls); if (files.length) setUploadMsg("Images uploaded — remember to Save product.");
        }} />
        {uploadMsg && <p className="mt-1 text-xs text-cocoa/65">{uploadMsg}</p>}
        <textarea className="input mt-2" rows={2} placeholder="…or paste image URLs, one per line"
          value={(p.imageUrls ?? []).join("\n")} onChange={(e) => set("imageUrls", e.target.value.split("\n"))} />
      </div>
      <div className="flex flex-wrap gap-5 text-sm">
        <label><input type="checkbox" checked={p.is_active !== false} onChange={(e) => set("is_active", e.target.checked)} /> Active (visible in shop)</label>
        <label><input type="checkbox" checked={!!p.is_new_arrival} onChange={(e) => set("is_new_arrival", e.target.checked)} /> New Arrival</label>
      </div>
      <p className="text-xs text-cocoa/55">Price, stock and image changes show on the storefront immediately after saving.</p>
      <div className="flex gap-3"><button className="btn-primary">Save product</button><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
