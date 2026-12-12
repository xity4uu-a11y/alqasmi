import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminAdsClient } from "@/components/AdminAdsClient";
import { isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminAdsPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  return (
    <AdminShell
      title="Meta Ads & Instagram Reels Launch Kit"
      subtitle="Download 4:5 campaign visuals, copy bilingual ad text, and launch Rs 1,500/day Karachi/Lahore/Islamabad ads"
    >
      <AdminAdsClient />
    </AdminShell>
  );
}
