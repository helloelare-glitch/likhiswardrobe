import { Suspense } from "react";
import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";
import { getProducts } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function CheckoutPage() {
  const { products } = await getProducts();
  return (
    <div className="fade-in pt-8">
      <h1 className="font-display text-3xl">Quick Checkout</h1>
      <p className="mt-1 text-sm text-cocoa/60">One simple step — delivery details, then secure prepaid payment.</p>
      <Suspense fallback={<p className="mt-6 text-sm">Loading checkout…</p>}><CheckoutClient products={products} /></Suspense>
    </div>
  );
}
