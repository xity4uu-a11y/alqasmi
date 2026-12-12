import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminInventoryClient } from "@/components/AdminInventoryClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const products = getAllProducts();

  return (
    <AdminShell
      title="Catalog & Stock Manager"
      subtitle="Control live Drop 01 PKR pricing, Lama margin spread, and per-size warehouse stock"
    >
      <AdminInventoryClient initialProducts={products} />
    </AdminShell>
  );
}
