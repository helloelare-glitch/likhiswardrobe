import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import { CATEGORIES, totalStock } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products, source } = await getProducts();
  const inStock = products.filter((p) => totalStock(p) > 0);
  const newArrivals = [...products].sort((a, b) => b.code.localeCompare(a.code)).slice(0, 8);
  // No sales data is invented: "Trending" = latest in-stock pieces until real order data exists.
  const trending = [...inStock].sort((a, b) => b.code.localeCompare(a.code)).slice(8, 16);
  const sale = products.filter((p) => p.discountPricePaise != null).slice(0, 8);
  return (
    <div className="fade-in">
      {source === "seed-preview" && (
        <p className="mt-4 rounded-2xl border border-gold/40 bg-blush/60 px-4 py-3 text-center text-xs text-cocoa/80">
          Preview mode: showing the real catalog verified on 29 Dec 2026. Connect Supabase + Razorpay (see README) to enable live orders and admin.
        </p>
      )}
      <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-blush via-cream to-beige px-6 py-14 text-center sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">New season · ₹100 OFF every piece</p>
        <h1 className="font-display mx-auto mt-4 max-w-2xl text-4xl leading-tight sm:text-5xl">Everyday elegance,<br />made for you.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-cocoa/70 sm:text-base">Short tops, single pieces, 2 piece and 3 piece sets — honest prices, prepaid secure checkout, delivered across India.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-primary">Shop Now</Link>
          <Link href="/shop?collection=sale" className="btn-outline">View Sale</Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Shop by category</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="card p-5 text-center transition hover:-translate-y-0.5">
              <p className="font-display text-lg">{c}</p>
              <p className="mt-1 text-xs text-cocoa/60">{products.filter((p) => p.category === c).length} styles</p>
            </Link>
          ))}
        </div>
      </section>

      <Section title="New Arrivals" href="/shop?collection=new" products={newArrivals} />
      {trending.length > 0 && <Section title="Trending Now" href="/shop" products={trending} />}
      <Section title="Sale — ₹100 OFF" href="/shop?collection=sale" products={sale} />

      <section className="card mt-14 p-8 text-center">
        <h2 className="font-display text-2xl">Follow the boutique</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-cocoa/70">New drops, styling reels and restock alerts on Instagram.</p>
        <a href="https://www.instagram.com/likhiswardrobe" target="_blank" rel="noreferrer" className="btn-primary mt-5">@likhiswardrobe</a>
        <p className="mt-5 text-xs text-cocoa/50">Prepaid only · Secure payment by Razorpay (UPI, cards, net banking) · No Cash on Delivery</p>
      </section>
    </div>
  );
}
function Section({ title, href, products }: { title: string; href: string; products: any[] }) {
  if (!products.length) return null;
  return (
    <section className="mt-12">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-2xl">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-gold">View all →</Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.code} product={p} />)}
      </div>
    </section>
  );
}
