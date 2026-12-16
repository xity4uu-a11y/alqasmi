"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Save, Trash2 } from "lucide-react";
import { calcSavingsPct, formatPKR } from "@/lib/constants";
import { HS_CUSTOMS_PRESETS } from "@/lib/admin-constants";
import type { LandedCostScenario } from "@/lib/types";

export function AdminCalculatorClient({
  initialScenarios,
}: {
  initialScenarios: LandedCostScenario[];
}) {
  const [scenarios, setScenarios] = useState<LandedCostScenario[]>(initialScenarios);

  const [scenarioName, setScenarioName] = useState("Winter Batch — 200pc 420gsm Hoodies");
  const [productName, setProductName] = useState("420gsm Boxy Hoodie");
  const [qty, setQty] = useState(200);
  const [unitPriceCny, setUnitPriceCny] = useState(41);
  const [exchangeRate, setExchangeRate] = useState(39.5);
  const [shippingMode, setShippingMode] = useState<"air" | "sea" | "road">("air");
  const [freightPkr, setFreightPkr] = useState(65000);
  const [customsPct, setCustomsPct] = useState(32);
  const [packagingPkr, setPackagingPkr] = useState(75);
  const [sellingPricePkr, setSellingPricePkr] = useState(2950);
  const [lamaPricePkr, setLamaPricePkr] = useState(3890);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const metrics = useMemo(() => {
    const unitFobPkr = unitPriceCny * exchangeRate;
    const totalFobPkr = unitFobPkr * qty;
    const customsTotalPkr = totalFobPkr * (customsPct / 100);
    const packagingTotalPkr = packagingPkr * qty;
    const totalBatchCostPkr = totalFobPkr + freightPkr + customsTotalPkr + packagingTotalPkr;
    const landedUnitPkr = totalBatchCostPkr / Math.max(1, qty);
    const grossProfitUnitPkr = sellingPricePkr - landedUnitPkr;
    const grossMarginPct = (grossProfitUnitPkr / Math.max(1, sellingPricePkr)) * 100;
    const totalRevenuePkr = sellingPricePkr * qty;
    const totalNetProfitPkr = grossProfitUnitPkr * qty;
    const breakEvenUnits = Math.ceil(totalBatchCostPkr / Math.max(1, sellingPricePkr));
    const undercutPct = calcSavingsPct(sellingPricePkr, lamaPricePkr);

    return {
      unitFobPkr,
      totalFobPkr,
      customsTotalPkr,
      packagingTotalPkr,
      totalBatchCostPkr,
      landedUnitPkr,
      grossProfitUnitPkr,
      grossMarginPct,
      totalRevenuePkr,
      totalNetProfitPkr,
      breakEvenUnits,
      undercutPct,
    };
  }, [
    qty,
    unitPriceCny,
    exchangeRate,
    freightPkr,
    customsPct,
    packagingPkr,
    sellingPricePkr,
    lamaPricePkr,
  ]);

  const applyPreset = (preset: (typeof HS_CUSTOMS_PRESETS)[number]) => {
    setProductName(preset.label);
    setScenarioName(`${qty}pc ${preset.label.split("(")[0].trim()}`);
    setUnitPriceCny(preset.defaultCny);
    setCustomsPct(preset.customsPct);
    setSellingPricePkr(preset.sellingPkr);
    setLamaPricePkr(preset.lamaPkr);
  };

  const loadScenario = (s: LandedCostScenario) => {
    setScenarioName(s.name);
    setProductName(s.product_name);
    setQty(s.qty);
    setUnitPriceCny(s.unit_price_cny);
    setExchangeRate(s.exchange_rate);
    setShippingMode(s.shipping_mode);
    setFreightPkr(s.freight_pkr);
    setCustomsPct(s.customs_pct);
    setPackagingPkr(s.packaging_pkr);
    setSellingPricePkr(s.selling_price_pkr);
    setLamaPricePkr(s.lama_price_pkr);
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/admin/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: scenarioName,
          product_name: productName,
          qty,
          unit_price_cny: unitPriceCny,
          exchange_rate: exchangeRate,
          shipping_mode: shippingMode,
          freight_pkr: freightPkr,
          customs_pct: customsPct,
          packaging_pkr: packagingPkr,
          selling_price_pkr: sellingPricePkr,
          lama_price_pkr: lamaPricePkr,
        }),
      });
      const data = await res.json();
      if (res.ok && data.scenario) {
        setScenarios((prev) => [data.scenario, ...prev]);
        setStatusMsg("Scenario saved to SQLite.");
        setTimeout(() => setStatusMsg(""), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/admin/scenarios?id=${id}`, { method: "DELETE" });
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Quick HS-Code Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5B56]">
          Garment Presets:
        </span>
        {HS_CUSTOMS_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className="border border-[#D8D4CA] bg-white px-3 py-1.5 text-[11px] font-medium text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Inputs */}
        <div className="border border-[#E5E2DA] bg-white p-6 xl:col-span-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
            <Calculator className="h-4 w-4 text-[#0F5132]" />
            <span>China Factory → Karachi Port Cost Inputs</span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Scenario Name
              </label>
              <input
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 text-xs outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Order Batch Quantity (pcs)
              </label>
              <input
                type="number"
                min={10}
                value={qty}
                onChange={(e) => setQty(Math.max(10, Number(e.target.value)))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs font-semibold outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Factory Unit Price (CNY ¥)
              </label>
              <input
                type="number"
                step="0.5"
                value={unitPriceCny}
                onChange={(e) => setUnitPriceCny(Number(e.target.value))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs font-semibold outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Exchange Rate (1 CNY → PKR)
              </label>
              <input
                type="number"
                step="0.1"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(Number(e.target.value))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Freight Mode
              </label>
              <select
                value={shippingMode}
                onChange={(e) => {
                  const m = e.target.value as "air" | "sea" | "road";
                  setShippingMode(m);
                  if (m === "air") setFreightPkr(Math.round(qty * 320));
                  if (m === "sea") setFreightPkr(Math.round(qty * 180));
                  if (m === "road") setFreightPkr(Math.round(qty * 240));
                }}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 text-xs"
              >
                <option value="air">Air Cargo Consolidator (7–10 days)</option>
                <option value="sea">Sea LCL Karachi Port (28–35 days)</option>
                <option value="road">CPEC Road Consolidator (15–20 days)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Total Freight &amp; Agent Fee (PKR)
              </label>
              <input
                type="number"
                value={freightPkr}
                onChange={(e) => setFreightPkr(Number(e.target.value))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Pakistan Customs + GST + RD (%)
              </label>
              <input
                type="number"
                step="1"
                value={customsPct}
                onChange={(e) => setCustomsPct(Number(e.target.value))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Woven Tags + Packaging / Unit (PKR)
              </label>
              <input
                type="number"
                value={packagingPkr}
                onChange={(e) => setPackagingPkr(Number(e.target.value))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                ALQASMI Selling Price (PKR)
              </label>
              <input
                type="number"
                value={sellingPricePkr}
                onChange={(e) => setSellingPricePkr(Number(e.target.value))}
                className="w-full border border-[#111111] bg-white px-3 py-2 font-mono text-xs font-bold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Lama / Mall Benchmark Price (PKR)
              </label>
              <input
                type="number"
                value={lamaPricePkr}
                onChange={(e) => setLamaPricePkr(Number(e.target.value))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#E5E2DA] pt-5">
            <span className="text-xs font-medium text-[#0F5132]">{statusMsg}</span>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Import Scenario"}
            </button>
          </div>
        </div>

        {/* Right: Live Economics Output */}
        <div className="space-y-4 xl:col-span-5">
          <div className="border border-[#111111] bg-[#111111] p-6 text-white">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#A3A19A]">
              Exact Landed Unit Cost (Karachi Warehouse)
            </p>
            <p className="mt-2 font-mono text-4xl font-semibold tabular-nums">
              {formatPKR(metrics.landedUnitPkr)}
              <span className="ml-2 text-xs font-normal text-[#A3A19A]">/ piece</span>
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#2A2A27] pt-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#A3A19A]">
                  Gross Profit / Piece
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#6EE7B7]">
                  {formatPKR(metrics.grossProfitUnitPkr)}
                </p>
                <p className="font-mono text-xs text-[#A3A19A]">
                  {metrics.grossMarginPct.toFixed(1)}% gross margin
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#A3A19A]">
                  Advantage vs Lama
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#6EE7B7]">
                  −{metrics.undercutPct}%
                </p>
                <p className="text-xs text-[#A3A19A]">
                  Target: ≥15% cheaper
                </p>
              </div>
            </div>
          </div>

          <div className="border border-[#E5E2DA] bg-white p-6 text-xs space-y-3">
            <p className="font-semibold uppercase tracking-[0.16em] text-[#111111]">
              Full Batch Breakdown ({qty} pcs)
            </p>
            <div className="flex justify-between text-[#5C5B56]">
              <span>Factory Goods (¥{unitPriceCny} × {qty})</span>
              <span className="font-mono text-[#111111]">{formatPKR(metrics.totalFobPkr)}</span>
            </div>
            <div className="flex justify-between text-[#5C5B56]">
              <span>Freight &amp; Clearing ({shippingMode.toUpperCase()})</span>
              <span className="font-mono text-[#111111]">{formatPKR(freightPkr)}</span>
            </div>
            <div className="flex justify-between text-[#5C5B56]">
              <span>Customs Duty &amp; Taxes ({customsPct}%)</span>
              <span className="font-mono text-[#111111]">{formatPKR(metrics.customsTotalPkr)}</span>
            </div>
            <div className="flex justify-between text-[#5C5B56]">
              <span>Branding, Labels &amp; Packaging</span>
              <span className="font-mono text-[#111111]">{formatPKR(metrics.packagingTotalPkr)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E5E2DA] pt-3 font-semibold text-[#111111]">
              <span>Total Capital Required</span>
              <span className="font-mono text-sm">{formatPKR(metrics.totalBatchCostPkr)}</span>
            </div>
            <div className="flex justify-between text-[#5C5B56]">
              <span>Projected Batch Revenue</span>
              <span className="font-mono text-[#111111]">{formatPKR(metrics.totalRevenuePkr)}</span>
            </div>
            <div className="flex justify-between text-[#0F5132] font-semibold">
              <span>Projected Batch Gross Profit</span>
              <span className="font-mono text-sm">{formatPKR(metrics.totalNetProfitPkr)}</span>
            </div>
            <div className="mt-2 bg-[#F3F2EE] px-3.5 py-2.5 text-[11px] text-[#111111]">
              Break-Even Point: Sell{" "}
              <strong className="font-mono">{metrics.breakEvenUnits} of {qty} pcs</strong>{" "}
              ({Math.round((metrics.breakEvenUnits / Math.max(1, qty)) * 100)}%) to recover 100% of your shipment capital.
            </div>
          </div>
        </div>
      </div>

      {/* Saved Scenarios */}
      <div className="border border-[#E5E2DA] bg-white p-6">
        <h2 className="font-serif text-2xl font-medium text-[#111111]">
          Saved Sourcing Scenarios ({scenarios.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DA] text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                <th className="py-2.5 pr-4">Scenario</th>
                <th className="px-3 py-2.5">Qty</th>
                <th className="px-3 py-2.5">Factory CNY</th>
                <th className="px-3 py-2.5">Mode</th>
                <th className="px-3 py-2.5">Selling PKR</th>
                <th className="px-3 py-2.5">Lama PKR</th>
                <th className="pl-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DA]">
              {scenarios.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAFAF8]">
                  <td className="py-3 pr-4 font-medium text-[#111111]">{s.name}</td>
                  <td className="px-3 py-3 font-mono">{s.qty}</td>
                  <td className="px-3 py-3 font-mono">¥{s.unit_price_cny}</td>
                  <td className="px-3 py-3 uppercase">{s.shipping_mode}</td>
                  <td className="px-3 py-3 font-mono font-semibold">{formatPKR(s.selling_price_pkr)}</td>
                  <td className="px-3 py-3 font-mono text-[#8E8C84]">{formatPKR(s.lama_price_pkr)}</td>
                  <td className="pl-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => loadScenario(s)}
                      className="mr-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F5132] hover:underline"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      className="text-[#8E8C84] hover:text-red-700"
                      aria-label="Delete scenario"
                    >
                      <Trash2 className="inline h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
