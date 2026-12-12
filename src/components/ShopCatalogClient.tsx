"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface ShopCatalogClientProps {
  initialProducts: Product[];
  initialCategory?: string;
  initialQuery?: string;
}

const CATEGORIES = [
  { id: "all", label: "All Pieces" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "unisex", label: "Unisex" },
];

const ITEM_TYPES = [
  "All Types",
  "Graphic Tee",
  "Oversize Tee",
  "Hoodie",
  "Shacket",
  "Knitwear",
  "Denim Jacket",
  "Cargo Pants",
  "Trousers",
  "Polo",
  "Bag",
  "Footwear",
  "Cap",
];

export function ShopCatalogClient({
  initialProducts,
  initialCategory = "all",
  initialQuery = "",
}: ShopCatalogClientProps) {
  const [category, setCategory] = useState(initialCategory);
  const [itemType, setItemType] = useState("All Types");
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState(initialQuery);

  const filtered = useMemo(() => {
    let list = [...initialProducts];

    if (category !== "all") {
      list = list.filter(
        (p) => p.category === category || (category !== "unisex" && p.category === "unisex")
      );
    }

    if (itemType !== "All Types") {
      list = list.filter((p) => p.item_type === itemType);
    }

    if (sizeFilter !== "ALL") {
      list = list.filter((p) => (p.stock[sizeFilter] ?? 0) > 0);
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.item_type.toLowerCase().includes(q) ||
          p.fabric_spec.toLowerCase().includes(q) ||
          p.origin_city.toLowerCase().includes(q)
      );
    }

    if (sort === "price_asc") list.sort((a, b) => a.price_pkr - b.price_pkr);
    if (sort === "price_desc") list.sort((a, b) => b.price_pkr - a.price_pkr);
    if (sort === "savings") {
      list.sort(
        (a, b) =>
          (b.lama_benchmark_pkr - b.price_pkr) / b.lama_benchmark_pkr -
          (a.lama_benchmark_pkr - a.price_pkr) / a.lama_benchmark_pkr
      );
    }

    return list;
  }, [initialProducts, category, itemType, sizeFilter, sort, query]);

  const clearFilters = () => {
    setCategory("all");
    setItemType("All Types");
    setSizeFilter("ALL");
    setQuery("");
    setSort("featured");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[#E5E2DA] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5B56]">
          PARAGON FALCON · Direct-To-Consumer Catalog
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-serif text-4xl font-medium tracking-tight text-[#111111] sm:text-5xl">
            {category === "men"
              ? "Men's Collection"
              : category === "women"
              ? "Women's Collection"
              : category === "unisex"
              ? "Unisex Heavyweights"
              : "Drop 01 — All Pieces"}
          </h1>
          <p className="font-mono text-xs text-[#5C5B56]">
            {filtered.length} {filtered.length === 1 ? "silhouette" : "silhouettes"}
          </p>
        </div>

        {/* Category Tabs + Search + Sort */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  category === c.id
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#D8D4CA] bg-white text-[#5C5B56] hover:border-[#111111] hover:text-[#111111]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-60 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8C84]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by fabric, item..."
                className="w-full border border-[#D8D4CA] bg-white py-2 pl-9 pr-8 text-xs text-[#111111] outline-none focus:border-[#111111]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E8C84]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 border border-[#D8D4CA] bg-white px-3 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#5C5B56]" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#111111] outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="savings">Biggest Savings vs Mall</option>
              </select>
            </div>
          </div>
        </div>

        {/* Garment Type & Size Filter Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {ITEM_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setItemType(type)}
                className={`px-3 py-1 text-[11px] transition-colors ${
                  itemType === type
                    ? "bg-[#EAE7DF] font-semibold text-[#111111]"
                    : "text-[#5C5B56] hover:bg-[#F3F2EE] hover:text-[#111111]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="mr-1 uppercase tracking-[0.14em] text-[#8E8C84]">Size:</span>
            {["ALL", "S", "M", "L", "XL", "OS", "EU 41", "EU 42", "EU 43"].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSizeFilter(sz)}
                className={`h-7 min-w-7 border px-2 font-mono text-[11px] ${
                  sizeFilter === sz
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#E5E2DA] bg-white text-[#5C5B56] hover:border-[#111111]"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif text-3xl text-[#111111]">No matching silhouettes</p>
          <p className="mt-2 text-xs text-[#5C5B56]">
            Try clearing one of your active filters to explore Drop 01.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 bg-[#111111] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
