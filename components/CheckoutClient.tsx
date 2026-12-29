"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatINR, salePrice, INDIAN_STATES, type Product } from "@/lib/types";
import { quoteShipping, DEFAULT_SHIPPING_CONFIG, type ShippingConfig } from "@/lib/shipping";
import { supabaseBrowser, authConfigured } from "@/lib/supabase-browser";
import { validateCheckout } from "@/lib/validation";
import { ProductImage } from "./ProductCard";

declare global { interface Window { Razorpay?: any } }

export default function CheckoutClient({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const product = products.find((p) => p.code === params.get("code"));
  const size = params.get("size") ?? "";
  const colour = params.get("colour") ?? "";
  const qty = Math.min(5, Math.max(1, parseInt(params.get("qty") ?? "1", 10) || 1));
  const [form, setForm] = useState({ name: "", mobile: "", whatsapp: "", address: "", city: "", state: "", pinCode: "" });
  const [config, setConfig] = useState<{ paymentsConfigured: boolean; shipping: ShippingConfig } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const idempotencyKey = useMemo(() => `chk_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`, []);
  useEffect(() => { fetch("/api/checkout").then((r) => r.json()).then(setConfig).catch(() => setConfig({ paymentsConfigured: false, shipping: DEFAULT_SHIPPING_CONFIG })); }, []);
  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) { setAuthChecked(true); return; }
    supabase.auth.getSession().then(async ({ data }) => {
      const session = data.session;
      setToken(session?.access_token ?? null);
      setAuthChecked(true);
      if (!session) return;
      const u = session.user;
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", u.id).maybeSingle();
      setForm((f) => ({
        name: profile?.full_name || u.user_metadata?.full_name || f.name,
        mobile: profile?.phone || (u.phone ?? "").replace(/^\+91/, "") || f.mobile,
        whatsapp: profile?.whatsapp || f.whatsapp,
        address: profile?.address || f.address, city: profile?.city || f.city,
        state: profile?.state || f.state, pinCode: profile?.pin_code || f.pinCode,
      }));
    });
  }, []);
  if (!product || !size) return <div className="card mt-8 p-8 text-center">Please choose a product and size first. <Link className="font-semibold text-gold" href="/shop">Go to shop →</Link></div>;
  const unit = salePrice(product);
  const shippingCfg = config?.shipping ?? DEFAULT_SHIPPING_CONFIG;
  const quote = form.state || form.city
    ? quoteShipping({ state: form.state, city: form.city, totalWeightGrams: (product.weightGrams ?? shippingCfg.defaultWeightGrams) * qty, subtotalPaise: unit * qty, config: shippingCfg })
    : null;
  const shipping = quote?.paise ?? null;
  const total = unit * qty + (shipping ?? 0);
  const loginNext = `/checkout?${params.toString()}`;
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });

  async function pay() {
    setFailure("");
    const errs = validateCheckout({ code: product!.code, size, colour, quantity: qty, ...form, idempotencyKey });
    setErrors(errs);
    if (errs.length) return;
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", { method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ code: product!.code, size, colour, quantity: qty, ...form, idempotencyKey }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start checkout. Please try again.");
      await new Promise<void>((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = () => resolve(); s.onerror = () => reject(new Error("Payment window could not load. Check your connection and retry."));
        document.body.appendChild(s);
      });
      const rzp = new window.Razorpay({
        key: data.razorpayKeyId, amount: data.amountPaise, currency: "INR",
        name: "LikhisWardrobe", description: `${product!.name} (${product!.code}) · Size ${size}`,
        order_id: data.razorpayOrderId,
        prefill: { name: form.name, contact: form.mobile },
        theme: { color: "#4A3728" },
        modal: { ondismiss: () => { setBusy(false); setFailure("Payment was cancelled. Your order is not confirmed and no amount was charged. You can try again."); } },
        handler: async (resp: any) => {
          const v = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: data.orderId, razorpayOrderId: resp.razorpay_order_id, razorpayPaymentId: resp.razorpay_payment_id, razorpaySignature: resp.razorpay_signature }) });
          const vd = await v.json();
          if (v.ok && vd.verified) {
            const q = new URLSearchParams({ order: vd.orderCode, product: `${product!.name} (${product!.code})`, size, qty: String(qty), total: String(data.amountPaise) });
            window.location.href = `/order-confirmation?${q}`;
          } else { setBusy(false); setFailure(vd.error || "Payment verification failed. If money was debited, contact us on WhatsApp/Instagram with your payment ID — do not pay again."); }
        },
      });
      rzp.on("payment.failed", (resp: any) => { setBusy(false); setFailure(`Payment failed: ${resp.error?.description || "please try another method"}. No order was confirmed.`); });
      rzp.open();
    } catch (e: any) { setBusy(false); setFailure(e.message); }
  }
  const needsLogin = authConfigured() && authChecked && !token;
  const blocked = !config?.paymentsConfigured || needsLogin;
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
      <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); pay(); }}>
        <h2 className="font-display text-xl">Delivery details</h2>
        <div><label className="label">Full name *</label><input className="input" value={form.name} onChange={set("name")} autoComplete="name" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Mobile number *</label><input className="input" inputMode="tel" maxLength={13} value={form.mobile} onChange={set("mobile")} autoComplete="tel" placeholder="10-digit mobile" /></div>
          <div><label className="label">WhatsApp (optional)</label><input className="input" inputMode="tel" maxLength={13} value={form.whatsapp} onChange={set("whatsapp")} placeholder="If different" /></div>
        </div>
        <div><label className="label">Complete delivery address *</label><textarea className="input" rows={3} value={form.address} onChange={set("address")} autoComplete="street-address" placeholder="House no, street, landmark" /></div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label">City *</label><input className="input" value={form.city} onChange={set("city")} /></div>
          <div><label className="label">State *</label><select className="input" value={form.state} onChange={set("state")}><option value="">Select state</option>{INDIAN_STATES.map((st) => <option key={st}>{st}</option>)}</select></div>
          <div><label className="label">PIN code *</label><input className="input" inputMode="numeric" maxLength={6} value={form.pinCode} onChange={set("pinCode")} autoComplete="postal-code" /></div>
        </div>
        {errors.length > 0 && <ul className="rounded-xl bg-rose/20 px-4 py-3 text-sm">{errors.map((e) => <li key={e}>• {e}</li>)}</ul>}
        {failure && <p className="rounded-xl bg-rose/20 px-4 py-3 text-sm font-medium">{failure}</p>}
        {needsLogin && (
          <p className="rounded-xl border border-gold/50 bg-blush/60 px-4 py-3 text-sm">
            Please <Link className="font-bold text-gold" href={`/login?next=${encodeURIComponent(loginNext)}`}>login with Google or mobile OTP</Link> to place this order. Your product, size and quantity will be kept.
          </p>
        )}
        {config && !config.paymentsConfigured && (
          <p className="rounded-xl border border-gold/50 bg-blush/60 px-4 py-3 text-sm">
            Online payments are not configured yet (Razorpay/Supabase keys pending). You can preview checkout and shipping, but no order can be placed until setup is complete — no fake order will be created.
          </p>
        )}
        <button type="submit" disabled={busy || blocked || !config} className="btn-primary w-full !py-4 tracking-widest">
          {busy ? "Processing…" : needsLogin ? "LOGIN TO PLACE ORDER" : blocked ? "PAYMENTS NOT CONFIGURED YET" : `PROCEED TO PAYMENT · ${formatINR(total)}`}
        </button>
        <p className="text-center text-xs text-cocoa/55">Prepaid only — UPI, debit/credit cards, net banking & wallets via Razorpay. No Cash on Delivery.</p>
      </form>
      <aside className="card h-fit p-6">
        <h2 className="font-display text-xl">Order summary</h2>
        <div className="mt-4 flex gap-4">
          <div className="w-20 shrink-0 overflow-hidden rounded-2xl"><ProductImage product={product} /></div>
          <div className="text-sm">
            <p className="font-display text-base">{product.name}</p>
            <p className="text-cocoa/60">Code {product.code} · Size {size}{colour ? ` · ${colour}` : ""} · Qty {qty}</p>
            <p className="mt-1"><span className="font-semibold">{formatINR(unit)}</span> <span className="text-cocoa/45 line-through">{formatINR(product.pricePaise)}</span> <span className="text-xs font-bold">₹100 OFF</span></p>
          </div>
        </div>
        <dl className="mt-5 space-y-2 border-t border-beige pt-4 text-sm">
          <div className="flex justify-between"><dt>Product total</dt><dd>{formatINR(unit * qty)}</dd></div>
          <div className="flex justify-between"><dt>Shipping{quote ? <span className="block text-xs font-normal text-cocoa/55">{quote.zoneLabel} · approx. {quote.weightGrams}g</span> : null}</dt>
            <dd>{shipping == null ? <span className="text-cocoa/55">Enter city &amp; state</span> : shipping === 0 ? "FREE" : formatINR(shipping)}</dd></div>
          <div className="flex justify-between border-t border-beige pt-3 text-base font-bold"><dt>Final payable</dt><dd>{shipping == null ? formatINR(unit * qty) + " + shipping" : formatINR(total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
