import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminSheetClient } from "@/components/AdminSheetClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSheetPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const products = getAllProducts();

  return (
    <AdminShell
      title="China Dropshipping Margin Sheet"
      subtitle="Audit exact China source URLs, USD costs, Pakistan shipping, and live website profit margins vs. Lama Retail"
    >
      <AdminSheetClient initialProducts={products} />
    </AdminShell>
  );
}
