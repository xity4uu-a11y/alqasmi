import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Package,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { isAdminAuthenticated } from "@/lib/auth";
import { PAKISTAN_CITIES, calcSavingsPct, formatPKR } from "@/lib/constants";
import {
  getAllBudgetItems,
  getAllOrders,
  getAllProducts,
  getAllRoadmapTasks,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const products = getAllProducts();
  const orders = getAllOrders();
  const tasks = getAllRoadmapTasks();
  const budget = getAllBudgetItems();

  const totalRevenue = orders
    .filter((o) => o.status !== "returned")
    .reduce((sum, o) => sum + o.total_pkr, 0);

  const totalCogs = orders
    .filter((o) => o.status !== "returned")
    .reduce(
      (sum, o) =>
        sum +
        o.items.reduce((acc, it) => acc + (it.landedCostPkr ?? Math.round(it.unitPricePkr * 0.5)) * it.qty, 0),
      0
    );

  const grossProfit = totalRevenue - totalCogs;
  const grossMarginPct = totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 100) : 0;
  const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

  const avgUndercut = Math.round(
    products.reduce((sum, p) => sum + calcSavingsPct(p.price_pkr, p.lama_benchmark_pkr), 0) /
      Math.max(1, products.length)
  );

  const doneTasks = tasks.filter((t) => t.status === "done").length;
  const launchPct = Math.round((doneTasks / Math.max(1, tasks.length)) * 100);

  const plannedBudget = budget.reduce((s, b) => s + b.planned_pkr, 0);
  const actualSpent = budget.reduce((s, b) => s + b.actual_pkr, 0);

  const totalStockUnits = products.reduce(
    (sum, p) => sum + Object.values(p.stock).reduce((a, b) => a + b, 0),
    0
  );

  // City live order distribution
  const cityCounts: Record<string, number> = {};
  for (const o of orders) {
    cityCounts[o.city] = (cityCounts[o.city] || 0) + 1;
  }

  const topMarketCities = PAKISTAN_CITIES.slice(0, 7);

  return (
    <AdminShell
      title="Executive Pulse"
      subtitle="China Import → Pakistan Direct-to-Consumer Command Center"
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-[#E5E2DA] bg-white p-5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#5C5B56]">
            <span>Gross Revenue</span>
            <Wallet className="h-4 w-4 text-[#0F5132]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#111111]">
            {formatPKR(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#5C5B56]">
            {orders.length} orders · AOV <span className="font-mono">{formatPKR(avgOrderValue)}</span>
          </p>
        </div>

        <div className="border border-[#E5E2DA] bg-white p-5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#5C5B56]">
            <span>Blended Gross Margin</span>
            <TrendingUp className="h-4 w-4 text-[#0F5132]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#0F5132]">
            {grossMarginPct}%
          </p>
          <p className="mt-1 text-xs text-[#5C5B56]">
            Net profit <span className="font-mono">{formatPKR(grossProfit)}</span> · {avgUndercut}% under Lama
          </p>
        </div>

        <div className="border border-[#E5E2DA] bg-white p-5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#5C5B56]">
            <span>Ready Inventory</span>
            <Package className="h-4 w-4 text-[#111111]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#111111]">
            {totalStockUnits} pcs
          </p>
          <p className="mt-1 text-xs text-[#5C5B56]">
            Across {products.length} Drop 01 SKUs at Karachi Hub
          </p>
        </div>

        <div className="border border-[#E5E2DA] bg-white p-5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#5C5B56]">
            <span>90-Day Launch Readiness</span>
            <CheckCircle2 className="h-4 w-4 text-[#0F5132]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#111111]">
            {launchPct}%
          </p>
          <p className="mt-1 text-xs text-[#5C5B56]">
            {doneTasks}/{tasks.length} milestones · Spent{" "}
            <span className="font-mono">{formatPKR(actualSpent)}</span> / {formatPKR(plannedBudget)}
          </p>
        </div>
      </div>

      {/* Main Analytics Row */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* City-wise Demand & Order Split */}
        <div className="border border-[#E5E2DA] bg-white p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5C5B56]">
                Pakistan Online Demand Index
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium">
                City-Wise Sales Potential
              </h2>
            </div>
            <MapPin className="h-4 w-4 text-[#0F5132]" />
          </div>

          <div className="mt-6 space-y-4">
            {topMarketCities.map((c) => {
              const liveOrders = cityCounts[c.name] || 0;
              return (
                <div key={c.name}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#111111]">
                      {c.name}
                      {liveOrders > 0 && (
                        <span className="ml-2 bg-[#0F5132]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#0F5132]">
                          {liveOrders} live {liveOrders === 1 ? "order" : "orders"}
                        </span>
                      )}
                    </span>
                    <span className="font-mono font-semibold text-[#111111]">
                      {c.demandIndex}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full bg-[#F3F2EE]">
                    <div
                      className="h-full bg-[#111111]"
                      style={{ width: `${c.demandIndex}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-5 border-t border-[#E5E2DA] pt-4 text-xs text-[#5C5B56]">
            Top 3 metros (Karachi, Lahore, Islamabad) generate <strong>~70% of Pakistan&apos;s online fashion volume</strong>. Focus Meta Reels ad spend here first.
          </p>
        </div>

        {/* Lama Price & Margin Benchmark Matrix */}
        <div className="border border-[#E5E2DA] bg-white p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5C5B56]">
                Competitive Advantage Matrix
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium">
                ALQASMI vs. Lama Retail Unit Economics
              </h2>
            </div>
            <Link
              href="/admin/calculator"
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F5132] hover:underline"
            >
              Cost Calculator
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E2DA] text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                  <th className="py-2.5 pr-3">Product</th>
                  <th className="px-2 py-2.5">Landed</th>
                  <th className="px-2 py-2.5">ALQASMI</th>
                  <th className="px-2 py-2.5">Lama Est.</th>
                  <th className="px-2 py-2.5">Undercut</th>
                  <th className="pl-2 py-2.5 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA] font-mono">
                {products.map((p) => {
                  const undercut = calcSavingsPct(p.price_pkr, p.lama_benchmark_pkr);
                  const marginPct = Math.round(((p.price_pkr - p.landed_cost_pkr) / p.price_pkr) * 100);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAFAF8]">
                      <td className="py-3 pr-3 font-sans font-medium text-[#111111]">
                        {p.name}
                      </td>
                      <td className="px-2 py-3 text-[#5C5B56]">{formatPKR(p.landed_cost_pkr)}</td>
                      <td className="px-2 py-3 font-semibold text-[#111111]">
                        {formatPKR(p.price_pkr)}
                      </td>
                      <td className="px-2 py-3 text-[#8E8C84] line-through">
                        {formatPKR(p.lama_benchmark_pkr)}
                      </td>
                      <td className="px-2 py-3 text-[#0F5132]">−{undercut}%</td>
                      <td className="pl-2 py-3 text-right font-semibold text-[#111111]">
                        {marginPct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            href: "/admin/sheet",
            title: "China Dropship Margin Sheet (.xlsx)",
            desc: "Inspect all 12 Made-in-China source links, live PKR profit margins vs. Lama Retail, and download Google Sheets workbook.",
          },
          {
            href: "/admin/orders",
            title: "Fulfill Orders Directly From China",
            desc: `${orders.filter((o) => !o.china_order_id && o.status !== "delivered").length} orders ready for 1-click Copy PK Address + China Supplier checkout.`,
          },
          {
            href: "/admin/launch",
            title: "Zero-Inventory Launch Plan & Budget",
            desc: "Track weekly dropshipping milestones and your low-capital launch budget.",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group flex items-start justify-between border border-[#E5E2DA] bg-white p-5 transition-colors hover:border-[#111111]"
          >
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
                {card.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B56]">{card.desc}</p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C5B56] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#111111]" />
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
