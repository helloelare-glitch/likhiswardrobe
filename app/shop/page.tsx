import { Suspense } from "react";
import type { Metadata } from "next";
import ShopClient from "@/components/ShopClient";
import { getProducts } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop All", description: "Browse short tops, single pieces, 2 piece and 3 piece sets at LikhisWardrobe." };
export default async function ShopPage() {
  const { products } = await getProducts();
  return (
    <div className="fade-in pt-8">
      <h1 className="font-display text-3xl">Shop</h1>
      <p className="mt-1 text-sm text-cocoa/60">Every piece is ₹100 OFF its MRP. Prepaid secure checkout.</p>
      <Suspense fallback={<p className="mt-6 text-sm">Loading products…</p>}><ShopClient products={products} /></Suspense>
    </div>
  );
}
