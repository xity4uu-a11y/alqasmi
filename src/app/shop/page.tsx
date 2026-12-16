import React from "react";
import { StoreShell } from "@/components/StoreShell";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { getAllProducts } from "@/lib/db";
import { toPublicProduct } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const products = getAllProducts().map(toPublicProduct);

  return (
    <StoreShell>
      <ShopCatalogClient
        initialProducts={products}
        initialCategory={params.category || "all"}
        initialQuery={params.q || ""}
      />
    </StoreShell>
  );
}
