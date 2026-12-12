import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminLaunchClient } from "@/components/AdminLaunchClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllBudgetItems, getAllRoadmapTasks } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLaunchPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const tasks = getAllRoadmapTasks();
  const budget = getAllBudgetItems();

  return (
    <AdminShell
      title="90-Day Launch Plan & Startup Budget"
      subtitle="Execute weekly launch milestones and manage PKR capital across Standard (200 pcs) or Lean (100 pcs) batches"
    >
      <AdminLaunchClient initialTasks={tasks} initialBudget={budget} />
    </AdminShell>
  );
}
