"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function BuyBox({ product }: { product: Product }) {
  const router = useRouter();
  const colours = [...new Set(product.variants.map((v) => v.colour).filter(Boolean))];
  const [colour, setColour] = useState(colours[0] ?? "");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const sizes = product.variants.filter((v) => !colour || v.colour === colour);
  const selected = sizes.find((v) => v.size === size);
  const available = selected ? selected.stock - (selected.reserved ?? 0) : 0;
  async function buy() {
    if (!size) return setError("Please select a size first.");
    if (available < qty) return setError("That size does not have enough stock.");
    const q = new URLSearchParams({ code: product.code, size, qty: String(qty) });
    if (colour) q.set("colour", colour);
    const checkout = `/checkout?${q}`;
    // Login is required to place an order. In preview mode (Supabase not
    // configured) checkout stays viewable with its honest setup notice.
    const supabase = supabaseBrowser();
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return router.push(`/login?next=${encodeURIComponent(checkout)}`);
    }
    router.push(checkout);
  }
  return (
    <div className="mt-6 space-y-5">
      {colours.length > 0 && (
        <div><p className="label">Colour</p>
          <div className="flex flex-wrap gap-2">{colours.map((c) => (
            <button key={c} onClick={() => { setColour(c); setSize(""); }} className={`rounded-full border px-4 py-2 text-sm ${colour === c ? "border-cocoa bg-cocoa text-ivory" : "border-beige bg-ivory"}`}>{c}</button>
          ))}</div>
        </div>
      )}
      <div><p className="label">Select size</p>
        <div className="flex flex-wrap gap-2">{sizes.map((v) => {
          const left = v.stock - (v.reserved ?? 0);
          return <button key={v.size} disabled={left <= 0} onClick={() => setSize(v.size)}
            className={`min-w-14 rounded-xl border px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${size === v.size ? "border-cocoa bg-cocoa text-ivory" : "border-beige bg-ivory"}`}>
            {v.size}{left <= 0 ? " · Sold out" : left <= 2 ? ` · ${left} left` : ""}
          </button>;
        })}</div>
      </div>
      <div className="flex items-center gap-4">
        <div><p className="label">Quantity</p>
          <div className="flex items-center rounded-full border border-beige bg-ivory">
            <button className="px-4 py-2 text-lg" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
            <span className="min-w-8 text-center font-semibold">{qty}</span>
            <button className="px-4 py-2 text-lg" onClick={() => setQty(Math.min(5, qty + 1))} aria-label="Increase quantity">+</button>
          </div>
        </div>
        <p className="pt-5 text-sm text-cocoa/60">{size ? (available > 0 ? `In stock (${available} available)` : "Sold out in this size") : "Choose a size to check stock"}</p>
      </div>
      {error && <p className="rounded-xl bg-rose/20 px-4 py-3 text-sm font-medium">{error}</p>}
      <button onClick={buy} className="btn-primary w-full !py-4 !text-base tracking-widest">BUY NOW</button>
      <p className="text-center text-xs text-cocoa/55">Login with Google or mobile OTP to order · Prepaid only · UPI, cards & net banking via Razorpay · No Cash on Delivery</p>
    </div>
  );
}
