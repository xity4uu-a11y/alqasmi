"use client";

import React, { useState } from "react";
import Link from "next/link";
import { calcSavingsPct, formatPKR } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { useCart } from "./CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [addedSize, setAddedSize] = useState<string | null>(null);
  const savings = Math.min(40, calcSavingsPct(product.price_pkr, product.lama_benchmark_pkr));
  const defaultColor = product.colors[0]?.name || "Default";
  const totalStock = Object.values(product.stock).reduce((a, b) => a + b, 0);

  const handleQuickAdd = (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();
    if ((product.stock[size] ?? 0) <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] || "/images/prod-graphic-tee.jpg",
      pricePkr: product.price_pkr,
      size,
      color: defaultColor,
    });
    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 1200);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3F2EE]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0] || "/images/prod-graphic-tee.jpg"}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Clean Customer-Facing Badges Only */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className="inline-block bg-[#FAFAF8]/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#111111]">
              {product.badge}
            </span>
          )}
          {savings > 0 && (
            <span className="inline-block bg-[#0F5132] px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-white">
              {savings}% below mall retail
            </span>
          )}
        </div>

        {/* Hover Quick-Add Size Bar */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-[#FAFAF8]/95 px-3 py-3 backdrop-blur-sm transition-transform duration-300 ease-out group-hover:translate-y-0">
          <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.15em] text-[#5C5B56]">
            <span>Quick Add</span>
            <span>{totalStock > 0 ? "In Stock" : "Sold Out"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {product.sizes.map((size) => {
              const available = (product.stock[size] ?? 0) > 0;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!available}
                  onClick={(e) => handleQuickAdd(e, size)}
                  className={`flex-1 border py-1.5 text-[11px] font-medium transition-colors ${
                    addedSize === size
                      ? "border-[#0F5132] bg-[#0F5132] text-white"
                      : available
                      ? "border-[#D8D4CA] bg-white text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                      : "cursor-not-allowed border-[#E5E2DA] bg-[#F3F2EE] text-[#B3B0A8] line-through"
                  }`}
                >
                  {addedSize === size ? "✓" : size}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="text-[13px] font-medium leading-snug text-[#111111] transition-opacity hover:opacity-70"
          >
            {product.name}
          </Link>
          <span className="shrink-0 font-mono text-[13px] font-medium tabular-nums text-[#111111]">
            {formatPKR(product.price_pkr)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#5C5B56]">
          <span className="uppercase tracking-[0.12em]">
            {product.category} · {product.item_type}
          </span>
          {product.lama_benchmark_pkr > product.price_pkr && (
            <span
              className="font-mono text-[11px] text-[#8E8C84] line-through tabular-nums"
              title="Comparable mall high-street retail"
            >
              {formatPKR(product.lama_benchmark_pkr)}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-1.5">
          {product.colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-3 w-3 rounded-full border border-[#D4D0C6]"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
