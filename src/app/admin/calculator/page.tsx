import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminCalculatorClient } from "@/components/AdminCalculatorClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllScenarios } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCalculatorPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const scenarios = getAllScenarios();

  return (
    <AdminShell
      title="China → Pakistan Landed Cost Calculator"
      subtitle="Model exact CNY factory quotes, Air/Sea/CPEC freight, Pakistan customs duty, and Lama margin advantage"
    >
      <AdminCalculatorClient initialScenarios={scenarios} />
    </AdminShell>
  );
}
