import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { products } = await getProducts();
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "daily", priority: 0.9 },
    ...["about","contact","shipping","returns","privacy","terms"].map((s) => ({ url: `${base}/policies/${s}`, changeFrequency: "monthly" as const, priority: 0.4 })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
