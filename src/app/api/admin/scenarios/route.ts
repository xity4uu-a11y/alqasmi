import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/auth";
import { getAllScenarios, getDb, mapScenarioRow } from "@/lib/db";

const createSchema = z.object({
  name: z.string().min(3),
  product_name: z.string().min(2),
  qty: z.number().int().min(10).max(100000),
  unit_price_cny: z.number().positive(),
  exchange_rate: z.number().positive(),
  shipping_mode: z.enum(["air", "sea", "road"]),
  freight_pkr: z.number().min(0),
  customs_pct: z.number().min(0).max(150),
  packaging_pkr: z.number().min(0),
  selling_price_pkr: z.number().positive(),
  lama_price_pkr: z.number().positive(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ scenarios: getAllScenarios() });
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid scenario data" }, { status: 400 });
    }
    const d = parsed.data;
    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO landed_cost_scenarios (
          name, product_name, qty, unit_price_cny, exchange_rate, shipping_mode,
          freight_pkr, customs_pct, packaging_pkr, selling_price_pkr, lama_price_pkr
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        d.name,
        d.product_name,
        d.qty,
        d.unit_price_cny,
        d.exchange_rate,
        d.shipping_mode,
        Math.round(d.freight_pkr),
        d.customs_pct,
        Math.round(d.packaging_pkr),
        Math.round(d.selling_price_pkr),
        Math.round(d.lama_price_pkr)
      );
    const created = db
      .prepare("SELECT * FROM landed_cost_scenarios WHERE id = ?")
      .get(Number(res.lastInsertRowid));
    return NextResponse.json({ scenario: mapScenarioRow(created!) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/scenarios error:", err);
    return NextResponse.json({ error: "Failed to save scenario" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const rawId = searchParams.get("id") || "";
  if (!/^\d+$/.test(rawId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  const id = Number(rawId);
  const db = getDb();
  db.prepare("DELETE FROM landed_cost_scenarios WHERE id = ?").run(id);
  return NextResponse.json({ deleted: true });
}
