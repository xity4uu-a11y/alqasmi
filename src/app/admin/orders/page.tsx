import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminOrdersClient } from "@/components/AdminOrdersClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllOrders } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const orders = getAllOrders();

  return (
    <AdminShell
      title="Orders & Fulfillment Desk"
      subtitle="Update courier tracking, verify JazzCash/EasyPaisa TIDs, and print dispatch slips"
    >
      <AdminOrdersClient initialOrders={orders} />
    </AdminShell>
  );
}
