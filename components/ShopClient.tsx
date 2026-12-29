"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "./ProductCard";
import { CATEGORIES, SIZES, salePrice, type Product } from "@/lib/types";

export default function ShopClient({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const [category, setCategory] = useState(params.get("category") ?? "All");
  const [collection] = useState(params.get("collection") ?? "");
  const [search, setSearch] = useState("");
  const [size, setSize] = useState("All");
  const [maxPrice, setMaxPrice] = useState(1200);
  const [sort, setSort] = useState("latest");
  const filtered = useMemo(() => {
    let list = products.filter((p) =>
      (category === "All" || p.category === category) &&
      (collection !== "sale" || p.discountPricePaise != null) &&
      (size === "All" || p.variants.some((v) => v.size === size && v.stock - (v.reserved ?? 0) > 0)) &&
      salePrice(p) <= maxPrice * 100 &&
      (p.name + " " + p.code + " " + p.category).toLowerCase().includes(search.toLowerCase())
    );
    if (collection === "new") list = [...list].sort((a, b) => b.code.localeCompare(a.code));
    if (sort === "latest") list.sort((a, b) => b.code.localeCompare(a.code));
    if (sort === "price-low") list.sort((a, b) => salePrice(a) - salePrice(b));
    if (sort === "price-high") list.sort((a, b) => salePrice(b) - salePrice(a));
    return list;
  }, [products, category, collection, size, maxPrice, search, sort]);
  return (
    <div>
      <div className="card mt-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input className="input" placeholder="Search name or code (LW052)" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option>All</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={size} onChange={(e) => setSize(e.target.value)} aria-label="Size">
          <option>All</option>{SIZES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="text-sm">Max price ₹{maxPrice}
          <input type="range" min={300} max={1200} step={50} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="w-full accent-[#B08D57]" />
        </label>
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="latest">Sort: Latest</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>
      </div>
      <p className="mt-4 text-sm text-cocoa/60">{filtered.length} product{filtered.length === 1 ? "" : "s"}{collection === "sale" ? " on sale — ₹100 OFF applied" : ""}</p>
      {filtered.length === 0
        ? <div className="card mt-4 p-10 text-center text-cocoa/70">No products match these filters. Try clearing search or choosing another size.</div>
        : <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{filtered.map((p) => <ProductCard key={p.code} product={p} />)}</div>}
    </div>
  );
}
