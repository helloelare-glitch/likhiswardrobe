import Link from "next/link";
import Image from "next/image";
import { formatINR, salePrice, totalStock, type Product } from "@/lib/types";

export function ProductImage({ product, className = "aspect-[3/4]" }: { product: Product; className?: string }) {
  if (product.images[0]) {
    return (
      <div className={`relative overflow-hidden bg-blush ${className}`}>
        <Image src={product.images[0]} alt={`${product.name} (${product.code})`} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition duration-500 hover:scale-105" loading="lazy" />
      </div>
    );
  }
  // Elegant placeholder (not a fake photo) until admin uploads the real image.
  return (
    <div className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-cream via-blush to-beige text-center ${className}`} aria-label={`${product.name} photo coming soon`}>
      <span className="font-display text-2xl text-gold">LikhisWardrobe</span>
      <span className="rounded-full border border-gold/50 px-3 py-1 text-xs font-semibold tracking-widest text-cocoa/70">{product.code}</span>
      <span className="px-4 text-xs text-cocoa/50">{product.category} · photo coming soon</span>
    </div>
  );
}

export function Price({ product, large = false }: { product: Product; large?: boolean }) {
  const sale = salePrice(product);
  const off = product.pricePaise - sale;
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`font-semibold text-cocoa ${large ? "text-3xl" : "text-base"}`}>{formatINR(sale)}</span>
      {off > 0 && <>
        <span className={`text-cocoa/45 line-through ${large ? "text-lg" : "text-sm"}`}>{formatINR(product.pricePaise)}</span>
        <span className="rounded-full bg-rose/25 px-2 py-0.5 text-[11px] font-bold text-cocoa">{formatINR(off)} OFF</span>
      </>}
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const stock = totalStock(product);
  return (
    <Link href={`/product/${product.slug}`} className="card fade-in block overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <ProductImage product={product} />
        {stock === 0 && <span className="absolute left-3 top-3 rounded-full bg-cocoa px-3 py-1 text-[11px] font-bold tracking-wide text-ivory">SOLD OUT</span>}
        {stock > 0 && stock <= 3 && <span className="absolute left-3 top-3 rounded-full bg-ivory/90 px-3 py-1 text-[11px] font-bold text-cocoa">Only {stock} left</span>}
      </div>
      <div className="space-y-1 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-gold">{product.category} · {product.code}</p>
        <h3 className="font-display text-base leading-snug">{product.name}</h3>
        <Price product={product} />
      </div>
    </Link>
  );
}
