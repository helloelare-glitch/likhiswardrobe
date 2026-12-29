import catalogJson from "@/data/catalog.json";
import type { Product } from "./types";
import { supabaseAnon, supabaseConfigured } from "./supabase";

export const seedProducts = (catalogJson as { products: Product[] }).products.map((p) => ({
  ...p, isSale: p.discountPricePaise != null,
}));

export interface CatalogResult { products: Product[]; source: "database" | "seed-preview" }

/** Live catalog from Supabase when configured; otherwise read-only seed preview
 *  (real catalog verified 29 Dec 2026) so the design can be previewed. */
export async function getProducts(): Promise<CatalogResult> {
  const db = supabaseAnon();
  if (db) {
    try {
      const { data, error } = await db
        .from("products")
        .select("id,code,name,slug,price_paise,discount_price_paise,description,fabric,is_active,is_new_arrival,is_sale,weight_grams,categories(name),product_images(url,sort_order),product_variants(size,colour,stock,reserved)")
        .eq("is_active", true)
        .order("code");
      if (!error && data && data.length > 0) {
        const products: Product[] = (data as any[]).map((r) => ({
          id: r.id, code: r.code, name: r.name, slug: r.slug,
          category: r.categories?.name ?? "",
          pricePaise: r.price_paise, discountPricePaise: r.discount_price_paise,
          description: r.description ?? "", fabric: r.fabric ?? "",
          images: (r.product_images ?? []).sort((a: any, b: any) => a.sort_order - b.sort_order).map((i: any) => i.url),
          variants: (r.product_variants ?? []).map((v: any) => ({ size: v.size, colour: v.colour ?? "", stock: v.stock, reserved: v.reserved ?? 0 })),
          isActive: r.is_active, isNewArrival: r.is_new_arrival, isSale: r.is_sale, weightGrams: r.weight_grams ?? 500,
        }));
        return { products, source: "database" };
      }
    } catch { /* fall through to seed preview */ }
  }
  return { products: seedProducts.filter((p) => p.isActive), source: "seed-preview" };
}
export async function getProductBySlug(slug: string): Promise<{ product: Product | null; source: string }> {
  const { products, source } = await getProducts();
  return { product: products.find((p) => p.slug === slug) ?? null, source };
}
export function isPreviewMode(): boolean { return !supabaseConfigured(); }
