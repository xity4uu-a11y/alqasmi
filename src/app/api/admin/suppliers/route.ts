import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/auth";
import { getAllSuppliers, getDb, mapSupplierRow } from "@/lib/db";

const createSchema = z.object({
  name: z.string().min(3),
  city: z.string().min(2),
  specialty: z.string().min(3),
  platform: z.enum(["Alibaba", "1688", "Made-in-China", "CJdropshipping"]),
  moq_pcs: z.number().int().positive(),
  unit_cost_cny_min: z.number().positive(),
  unit_cost_cny_max: z.number().positive(),
  lead_time_days: z.number().int().positive(),
  contact_handle: z.string().min(2),
  notes: z.string().default(""),
});

const patchSchema = z.object({
  id: z.number().int().positive(),
  sample_status: z.enum(["not_contacted", "contacted", "sample_ordered", "approved"]).optional(),
  notes: z.string().optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ suppliers: getAllSuppliers() });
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
      return NextResponse.json({ error: "Invalid supplier fields" }, { status: 400 });
    }
    const d = parsed.data;
    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO suppliers (
          name, city, specialty, platform, moq_pcs, unit_cost_cny_min,
          unit_cost_cny_max, lead_time_days, sample_status, contact_handle, rating, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'not_contacted', ?, 4.8, ?)`
      )
      .run(
        d.name,
        d.city,
        d.specialty,
        d.platform,
        d.moq_pcs,
        d.unit_cost_cny_min,
        d.unit_cost_cny_max,
        d.lead_time_days,
        d.contact_handle,
        d.notes
      );
    const created = db.prepare("SELECT * FROM suppliers WHERE id = ?").get(Number(res.lastInsertRowid));
    return NextResponse.json({ supplier: mapSupplierRow(created!) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/suppliers error:", err);
    return NextResponse.json({ error: "Failed to add supplier" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid supplier update" }, { status: 400 });
    }
    const db = getDb();
    const existing = db.prepare("SELECT * FROM suppliers WHERE id = ?").get(parsed.data.id);
    if (!existing) {
      return NextResponse.json({ error: "Supplier not found" }, { status: 404 });
    }
    const current = mapSupplierRow(existing);
    db.prepare("UPDATE suppliers SET sample_status = ?, notes = ? WHERE id = ?").run(
      parsed.data.sample_status ?? current.sample_status,
      parsed.data.notes !== undefined ? parsed.data.notes : current.notes,
      current.id
    );
    const updated = db.prepare("SELECT * FROM suppliers WHERE id = ?").get(current.id);
    return NextResponse.json({ supplier: mapSupplierRow(updated!) });
  } catch (err) {
    console.error("PATCH /api/admin/suppliers error:", err);
    return NextResponse.json({ error: "Failed to update supplier" }, { status: 500 });
  }
}
