"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatPKR } from "@/lib/constants";
import type { PublicProduct } from "@/lib/sanitize";
import { useCart } from "./CartContext";

export function ProductCard({ product }: { product: PublicProduct }) {
  const { addItem } = useCart();
  const [addedSize, setAddedSize] = useState<string | null>(null);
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
      image: product.images[0] || "/images/prod-women-trench.jpg",
      pricePkr: product.price_pkr,
      size,
      color: defaultColor,
    });
    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 1200);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECEAE4]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0] || "/images/prod-women-trench.jpg"}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Whisper-Quiet Single Luxury Tag — Zero Discount Clutter */}
        {product.badge && (
          <div className="pointer-events-none absolute left-3 top-3">
            <span className="inline-block bg-[#111111]/85 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-[#F5F3EE] backdrop-blur-sm">
              {product.badge}
            </span>
          </div>
        )}

        {/* Hover Quick-Add Size Bar */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-[#FAFAF8]/96 px-3.5 py-3.5 backdrop-blur-md transition-transform duration-300 ease-out group-hover:translate-y-0">
          <div className="mb-2 flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-[#5C5B56]">
            <span>Quick Add</span>
            <span>{totalStock > 0 ? "In Stock · Ships Today" : "Restocking"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {product.sizes.map((size) => {
              const available = (product.stock[size] ?? 0) > 0;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!available}
                  onClick={(e) => handleQuickAdd(e, size)}
                  className={`min-w-[34px] flex-1 border py-1.5 text-[10px] font-medium tracking-[0.06em] transition-colors ${
                    addedSize === size
                      ? "border-[#111111] bg-[#111111] text-white"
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

      {/* Quiet-Luxury Minimal Product Info */}
      <div className="mt-4 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/product/${product.slug}`}
            className="text-[13px] font-medium leading-snug tracking-[0.01em] text-[#111111] transition-opacity hover:opacity-65"
          >
            {product.name}
          </Link>
          <span className="shrink-0 font-mono text-[13px] font-medium tabular-nums text-[#111111]">
            {formatPKR(product.price_pkr)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#7A7870]">
          <span>{product.item_type}</span>
          <span>{product.colors[0]?.name}</span>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5">
          {product.colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-2.5 w-2.5 rounded-full border border-[#CFCBC0]"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
