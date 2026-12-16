import React from "react";
import { notFound } from "next/navigation";
import { StoreShell } from "@/components/StoreShell";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";
import { getAllProducts, getProductBySlug, getReviewsForProduct } from "@/lib/db";
import { toPublicProduct } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rawProduct = getProductBySlug(slug);
  if (!rawProduct) notFound();

  const product = toPublicProduct(rawProduct);
  const reviews = getReviewsForProduct(product.id);
  const all = getAllProducts().filter((p) => p.id !== product.id);
  const sameCategory = all.filter((p) => p.category === product.category);
  const others = all.filter((p) => p.category !== product.category);
  const related = [...sameCategory, ...others].slice(0, 4).map(toPublicProduct);

  return (
    <StoreShell>
      <ProductDetailClient product={product} initialReviews={reviews} />

      <section className="border-t border-[#E5E2DA] bg-[#F3F2EE] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
            Drop 01
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#111111]">
            You May Also Like
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
