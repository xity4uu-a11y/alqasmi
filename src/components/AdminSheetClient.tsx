"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Save,
  ShoppingCart,
} from "lucide-react";
import {
  USD_TO_PKR,
  calcMarginPct,
  calcSavingsPct,
  formatPKR,
  formatUSD,
} from "@/lib/constants";
import type { Product } from "@/lib/types";

interface RowEdit {
  unit_cost_usd: number;
  china_shipping_pkr: number;
  price_pkr: number;
  lama_benchmark_pkr: number;
}

export function AdminSheetClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [fxRate, setFxRate] = useState<number>(USD_TO_PKR);
  const [edits, setEdits] = useState<Record<number, RowEdit>>({});
  const [savedId, setSavedId] = useState<number | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  const getRow = (p: Product): RowEdit =>
    edits[p.id] ?? {
      unit_cost_usd: p.unit_cost_usd,
      china_shipping_pkr: p.china_shipping_pkr,
      price_pkr: p.price_pkr,
      lama_benchmark_pkr: p.lama_benchmark_pkr,
    };

  const patchRow = (p: Product, patch: Partial<RowEdit>) => {
    const cur = getRow(p);
    setEdits((prev) => ({ ...prev, [p.id]: { ...cur, ...patch } }));
  };

  const saveRow = async (p: Product) => {
    const cur = getRow(p);
    const landed = Math.round(cur.unit_cost_usd * fxRate) + cur.china_shipping_pkr;
    setSavingId(p.id);
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unit_cost_usd: cur.unit_cost_usd,
          china_shipping_pkr: cur.china_shipping_pkr,
          landed_cost_pkr: landed,
          price_pkr: cur.price_pkr,
          lama_benchmark_pkr: cur.lama_benchmark_pkr,
        }),
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setProducts((prev) => prev.map((x) => (x.id === p.id ? data.product : x)));
        setSavedId(p.id);
        setTimeout(() => setSavedId(null), 1500);
      }
    } finally {
      setSavingId(null);
    }
  };

  const summary = useMemo(() => {
    let totalMargin = 0;
    let totalMarginPct = 0;
    let totalSavings = 0;
    let totalSell = 0;
    for (const p of products) {
      const cur = getRow(p);
      const landed = Math.round(cur.unit_cost_usd * fxRate) + cur.china_shipping_pkr;
      const profit = cur.price_pkr - landed;
      totalMargin += profit;
      totalMarginPct += calcMarginPct(cur.price_pkr, landed);
      totalSavings += calcSavingsPct(cur.price_pkr, cur.lama_benchmark_pkr);
      totalSell += cur.price_pkr;
    }
    const n = Math.max(1, products.length);
    return {
      count: products.length,
      avgProfitPkr: Math.round(totalMargin / n),
      avgMarginPct: (totalMarginPct / n).toFixed(1),
      avgSavingsPct: Math.round(totalSavings / n),
      avgSellPkr: Math.round(totalSell / n),
      monthly50Profit: Math.round((totalMargin / n) * 50),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, edits, fxRate]);

  return (
    <div className="space-y-6">
      {/* Top Action & Google Sheets Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#0F5132]/30 bg-[#0F5132]/5 p-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F5132]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Master China Dropshipping Margin Sheet · 12 Verified Lama-Style SKUs</span>
          </div>
          <p className="mt-1 text-xs text-[#3E3D39]">
            Edit any China cost, Pakistan shipping, or PARAGON FALCON selling price below — margins recalculate live and publish straight to your website. Export as a 3-tab formula-powered Google Sheets workbook (`.xlsx`) anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/api/admin/export-sheet?format=xlsx"
            className="inline-flex items-center gap-2 bg-[#0F5132] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" />
            Download Google Sheet (.xlsx)
          </a>
          <a
            href="/api/admin/export-sheet?format=csv&tab=products"
            className="inline-flex items-center gap-1.5 border border-[#111111] bg-white px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] hover:bg-[#F3F2EE]"
          >
            Products CSV
          </a>
          <a
            href="/api/admin/export-sheet?format=csv&tab=orders"
            className="inline-flex items-center gap-1.5 border border-[#D8D4CA] bg-white px-3.5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#5C5B56] hover:border-[#111111] hover:text-[#111111]"
          >
            Orders Queue CSV
          </a>
          <a
            href="https://sheets.new"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#D8D4CA] bg-white px-3.5 py-2.5 text-xs font-medium text-[#0B57D0] hover:border-[#0B57D0]"
          >
            Open sheets.new
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Live Summary KPI Strip + Editable FX Rate */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="border border-[#E5E2DA] bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
            USD → PKR FX Rate
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-mono text-xs text-[#5C5B56]">$1 = Rs</span>
            <input
              type="number"
              value={fxRate}
              onChange={(e) => setFxRate(Math.max(100, Number(e.target.value)))}
              className="w-20 border border-[#111111] bg-[#FAFAF8] px-2 py-1 font-mono text-sm font-bold text-[#111111]"
            />
          </div>
        </div>

        <div className="border border-[#E5E2DA] bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
            Avg Profit / Order
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F5132]">
            {formatPKR(summary.avgProfitPkr)}
          </p>
        </div>

        <div className="border border-[#E5E2DA] bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
            Avg Net Margin %
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0F5132]">
            {summary.avgMarginPct}%
          </p>
        </div>

        <div className="border border-[#E5E2DA] bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
            Cheaper vs Lama
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#111111]">
            −{summary.avgSavingsPct}%
          </p>
        </div>

        <div className="border border-[#111111] bg-[#111111] p-4 text-white">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#A3A19A]">
            Est. Profit (50 Orders/mo)
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#6EE7B7]">
            {formatPKR(summary.monthly50Profit)}
          </p>
        </div>
      </div>

      {/* Live Interactive Spreadsheet Table */}
      <div className="overflow-x-auto border border-[#E5E2DA] bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5E2DA] bg-[#111111] text-[10px] uppercase tracking-[0.12em] text-white">
              <th className="px-3 py-3.5">SKU &amp; Product (Lama Style)</th>
              <th className="px-3 py-3.5">China Source Supplier</th>
              <th className="px-3 py-3.5 text-right">China USD</th>
              <th className="px-3 py-3.5 text-right">PK Ship (Rs)</th>
              <th className="px-3 py-3.5 text-right">Landed (Rs)</th>
              <th className="px-3 py-3.5 text-right">Website Price</th>
              <th className="bg-[#0F5132] px-3 py-3.5 text-right">Our Margin</th>
              <th className="px-3 py-3.5 text-right">Lama Price</th>
              <th className="px-3 py-3.5 text-center">Source Links</th>
              <th className="px-3 py-3.5 text-right">Publish</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2DA]">
            {products.map((p) => {
              const cur = getRow(p);
              const chinaPkr = Math.round(cur.unit_cost_usd * fxRate);
              const landed = chinaPkr + cur.china_shipping_pkr;
              const profitPkr = cur.price_pkr - landed;
              const marginPct = calcMarginPct(cur.price_pkr, landed);
              const cheaperPct = calcSavingsPct(cur.price_pkr, cur.lama_benchmark_pkr);

              return (
                <tr key={p.id} className="hover:bg-[#FAFAF8]">
                  <td className="px-3 py-3.5 align-top">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={p.images[0] || "/images/prod-graphic-tee.jpg"}
                        alt={p.name}
                        className="h-12 w-10 shrink-0 bg-[#F3F2EE] object-cover object-top"
                      />
                      <div>
                        <span className="font-mono text-[10px] font-semibold text-[#5C5B56]">
                          {p.sku} · {p.category.toUpperCase()}
                        </span>
                        <Link
                          href={`/product/${p.slug}`}
                          target="_blank"
                          className="block font-semibold text-[#111111] hover:underline"
                        >
                          {p.name}
                        </Link>
                        <p className="text-[10px] text-[#5C5B56]">{p.lama_style_match}</p>
                      </div>
                    </div>
                  </td>

                  <td className="max-w-[200px] px-3 py-3.5 align-top">
                    <p className="font-medium text-[#111111]">{p.supplier_name}</p>
                    <p className="text-[10px] text-[#5C5B56]">
                      {p.origin_city} · {p.source_platform}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#0F5132]">{p.moq_note}</p>
                  </td>

                  <td className="px-3 py-3.5 align-top text-right font-mono">
                    <input
                      type="number"
                      step="0.1"
                      value={cur.unit_cost_usd}
                      onChange={(e) =>
                        patchRow(p, { unit_cost_usd: Math.max(0.1, Number(e.target.value)) })
                      }
                      className="w-18 border border-[#D8D4CA] bg-[#FAFAF8] px-2 py-1 text-right font-mono text-xs"
                    />
                    <p className="mt-1 text-[10px] text-[#8E8C84]">{formatPKR(chinaPkr)}</p>
                  </td>

                  <td className="px-3 py-3.5 align-top text-right font-mono">
                    <input
                      type="number"
                      step="50"
                      value={cur.china_shipping_pkr}
                      onChange={(e) =>
                        patchRow(p, { china_shipping_pkr: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-18 border border-[#D8D4CA] bg-[#FAFAF8] px-2 py-1 text-right font-mono text-xs"
                    />
                  </td>

                  <td className="px-3 py-3.5 align-top text-right font-mono font-semibold text-[#111111]">
                    {formatPKR(landed)}
                  </td>

                  <td className="px-3 py-3.5 align-top text-right font-mono">
                    <input
                      type="number"
                      step="50"
                      value={cur.price_pkr}
                      onChange={(e) =>
                        patchRow(p, { price_pkr: Math.max(100, Number(e.target.value)) })
                      }
                      className="w-22 border border-[#111111] bg-white px-2 py-1 text-right font-mono text-xs font-bold"
                    />
                  </td>

                  <td className="bg-[#0F5132]/5 px-3 py-3.5 align-top text-right font-mono">
                    <p
                      className={`font-bold ${
                        profitPkr > 0 ? "text-[#0F5132]" : "text-red-700"
                      }`}
                    >
                      +{formatPKR(profitPkr)}
                    </p>
                    <p className="text-[11px] font-semibold text-[#0F5132]">
                      {marginPct.toFixed(1)}%
                    </p>
                  </td>

                  <td className="px-3 py-3.5 align-top text-right font-mono">
                    <p className="text-[#8E8C84] line-through">
                      {formatPKR(cur.lama_benchmark_pkr)}
                    </p>
                    <p className="text-[10px] font-semibold text-[#0F5132]">
                      −{cheaperPct}% cheaper
                    </p>
                  </td>

                  <td className="px-3 py-3.5 align-top text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      {p.source_url && (
                        <a
                          href={p.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 border border-[#D8D4CA] bg-white px-2 py-1 text-[10px] font-semibold text-[#0B57D0] hover:border-[#0B57D0]"
                        >
                          Made-in-China
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                      {p.dropship_search_url && (
                        <a
                          href={p.dropship_search_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 bg-[#F3F2EE] px-2 py-1 text-[10px] font-medium text-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          <ShoppingCart className="h-2.5 w-2.5" />
                          1-pc AliExpress
                        </a>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top text-right">
                    <button
                      type="button"
                      disabled={savingId === p.id}
                      onClick={() => saveRow(p)}
                      className={`inline-flex items-center gap-1 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                        savedId === p.id
                          ? "bg-[#0F5132] text-white"
                          : "bg-[#111111] text-white hover:opacity-90"
                      }`}
                    >
                      {savedId === p.id ? (
                        <>
                          <Check className="h-3 w-3" />
                          Live
                        </>
                      ) : (
                        <>
                          <Save className="h-3 w-3" />
                          Save
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer note */}
      <div className="border border-[#E5E2DA] bg-[#F3F2EE] p-4 text-xs text-[#5C5B56]">
        <strong className="text-[#111111]">How to open in Google Sheets in 5 seconds:</strong>{" "}
        Click <strong>Download Google Sheet (.xlsx)</strong> above → open{" "}
        <a
          href="https://sheets.new"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-[#0B57D0] underline"
        >
          sheets.new
        </a>{" "}
        → <em>File → Import → Upload</em> → drop{" "}
        <code className="font-mono text-[#111111]">PARAGON-FALCON-China-Dropshipping-Master-Sheet.xlsx</code>.
        All 3 tabs, clickable China source links, and live margin formulas (`=K5-J5`, `=L5/K5`) remain 100% live inside Google Sheets!
        (Average USD cost across {products.length} items: {formatUSD(products.reduce((s, p) => s + p.unit_cost_usd, 0) / Math.max(1, products.length))}.)
      </div>
    </div>
  );
}
