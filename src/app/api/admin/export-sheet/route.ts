import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { USD_TO_PKR, calcMarginPct, calcSavingsPct } from "@/lib/constants";
import { getAllOrders, getAllProducts } from "@/lib/db";

function csvEscape(val: unknown): string {
  let s = String(val ?? "");
  // Prevent CSV / Excel Formula Injection (DDE / formula execution)
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") || "csv";
  const tab = searchParams.get("tab") || "products";

  if (format === "xlsx") {
    const filePath = path.join(
      process.cwd(),
      "exports",
      "PARAGON-FALCON-China-Dropshipping-Master-Sheet.xlsx"
    );
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Master XLSX workbook not found." }, { status: 404 });
    }
    const buffer = fs.readFileSync(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition":
          'attachment; filename="PARAGON-FALCON-China-Dropshipping-Master-Sheet.xlsx"',
      },
    });
  }

  if (tab === "orders") {
    const orders = getAllOrders();
    const header = [
      "Order #",
      "Date",
      "Customer Name",
      "Phone",
      "Pakistan Street Address",
      "City",
      "Ordered Items",
      "China Source URL",
      "Collected (PKR)",
      "China Landed Cost (PKR)",
      "Net Profit (PKR)",
      "Payment Method",
      "China Order ID",
      "Tracking Code",
      "Status",
    ];
    const lines = [header.map(csvEscape).join(",")];
    for (const o of orders) {
      const itemsSummary = o.items
        .map((i) => `${i.name} (${i.size}/${i.color} x${i.qty})`)
        .join(" | ");
      const firstSource = o.items[0]?.sourceUrl || "";
      lines.push(
        [
          o.order_number,
          o.created_at.slice(0, 10),
          o.customer_name,
          o.phone,
          o.address,
          o.city,
          itemsSummary,
          firstSource,
          o.total_pkr,
          o.supplier_cost_pkr,
          o.net_profit_pkr,
          o.payment_method,
          o.china_order_id || "",
          o.tracking_code || "",
          o.status,
        ]
          .map(csvEscape)
          .join(",")
      );
    }

    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="alqasmi-dropship-orders-live.csv"',
      },
    });
  }

  // Live Products & Margins CSV straight from SQLite
  const products = getAllProducts();
  const header = [
    "SKU",
    "Product Name",
    "Category",
    "Lama Retail Style Match",
    "China Supplier",
    "Platform",
    "MOQ / Dropship Note",
    "China Cost (USD)",
    `China Cost (PKR @${USD_TO_PKR})`,
    "Direct PK Shipping+Customs (PKR)",
    "Total Landed Cost (PKR)",
    "ALQASMI Website Price (PKR)",
    "Our Net Margin (PKR)",
    "Margin %",
    "Lama Retail Price (PKR)",
    "% Cheaper vs Lama",
    "China Source URL",
    "1-Click AliExpress Dropship Link",
  ];
  const lines = [header.map(csvEscape).join(",")];
  for (const p of products) {
    const chinaPkr = Math.round(p.unit_cost_usd * USD_TO_PKR);
    const marginPkr = p.price_pkr - p.landed_cost_pkr;
    const marginPct = calcMarginPct(p.price_pkr, p.landed_cost_pkr);
    const savingsPct = calcSavingsPct(p.price_pkr, p.lama_benchmark_pkr);
    lines.push(
      [
        p.sku,
        p.name,
        p.category,
        p.lama_style_match,
        p.supplier_name,
        p.source_platform,
        p.moq_note,
        p.unit_cost_usd.toFixed(2),
        chinaPkr,
        p.china_shipping_pkr,
        p.landed_cost_pkr,
        p.price_pkr,
        marginPkr,
        `${marginPct}%`,
        p.lama_benchmark_pkr,
        `${savingsPct}%`,
        p.source_url,
        p.dropship_search_url,
      ]
        .map(csvEscape)
        .join(",")
    );
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="alqasmi-china-margins-live.csv"',
    },
  });
}
