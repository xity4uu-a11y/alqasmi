import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminSuppliersClient } from "@/components/AdminSuppliersClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllSuppliers } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSuppliersPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const suppliers = getAllSuppliers();

  return (
    <AdminShell
      title="China Suppliers & RFQ Engine"
      subtitle="Manage Guangzhou, Foshan, Zhuhai, Dongguan & Yiwu factory pipelines and generate Alibaba/1688 RFQs"
    >
      <AdminSuppliersClient initialSuppliers={suppliers} />
    </AdminShell>
  );
}
