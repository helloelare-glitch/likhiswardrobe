import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { Price, ProductImage } from "@/components/ProductCard";
import ProductCard from "@/components/ProductCard";
import BuyBox from "@/components/BuyBox";
import { salePrice, totalStock } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const desc = `${product.name} (${product.code}) — ${product.category} at LikhisWardrobe. ₹${salePrice(product) / 100} after ₹100 OFF.`;
  return { title: `${product.name} ${product.code}`, description: desc,
    openGraph: { title: `${product.name} | LikhisWardrobe`, description: desc, images: product.images[0] ? [product.images[0]] : [] } };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) notFound();
  const { products } = await getProducts();
  const related = products.filter((p) => p.category === product.category && p.code !== product.code).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, sku: product.code,
    category: product.category, description: product.description || `${product.category} from LikhisWardrobe`,
    image: product.images, brand: { "@type": "Brand", name: "LikhisWardrobe" },
    offers: { "@type": "Offer", priceCurrency: "INR", price: (salePrice(product) / 100).toFixed(2),
      availability: totalStock(product) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <div className="fade-in pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-xs text-cocoa/55"><Link href="/shop" className="hover:text-gold">Shop</Link> / <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-gold">{product.category}</Link> / {product.code}</p>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="card overflow-hidden">
          <ProductImage product={product} className="aspect-[3/4] w-full" />
          {product.images.length > 1 && <div className="grid grid-cols-4 gap-2 p-2">{product.images.slice(1).map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={product.name} loading="lazy" className="aspect-[3/4] w-full rounded-xl object-cover" />))}</div>}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold">{product.category} · Code {product.code}</p>
          <h1 className="font-display mt-2 text-3xl leading-tight sm:text-4xl">{product.name}</h1>
          <div className="mt-4"><Price product={product} large /></div>
          <p className="mt-1 text-xs text-cocoa/55">MRP inclusive of all taxes. Shipping shown at checkout.</p>
          {product.description && <p className="mt-5 text-sm leading-relaxed text-cocoa/80">{product.description}</p>}
          {product.fabric && <p className="mt-3 text-sm"><span className="font-semibold">Fabric:</span> {product.fabric}</p>}
          <BuyBox product={product} />
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-14"><h2 className="font-display text-2xl">You may also like</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{related.map((p) => <ProductCard key={p.code} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
