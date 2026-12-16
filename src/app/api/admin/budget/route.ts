import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/auth";
import { getAllBudgetItems, getDb, mapBudgetRow } from "@/lib/db";

const patchSchema = z.object({
  id: z.number().int().positive(),
  actual_pkr: z.number().int().min(0).optional(),
  planned_pkr: z.number().int().min(0).optional(),
  status: z.enum(["planned", "committed", "paid"]).optional(),
  notes: z.string().optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ items: getAllBudgetItems() });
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
      return NextResponse.json({ error: "Invalid budget update" }, { status: 400 });
    }
    const db = getDb();
    const row = db.prepare("SELECT * FROM budget_items WHERE id = ?").get(parsed.data.id);
    if (!row) {
      return NextResponse.json({ error: "Budget line not found" }, { status: 404 });
    }
    const cur = mapBudgetRow(row);
    db.prepare(
      "UPDATE budget_items SET actual_pkr = ?, planned_pkr = ?, status = ?, notes = ? WHERE id = ?"
    ).run(
      parsed.data.actual_pkr ?? cur.actual_pkr,
      parsed.data.planned_pkr ?? cur.planned_pkr,
      parsed.data.status ?? cur.status,
      parsed.data.notes !== undefined ? parsed.data.notes : cur.notes,
      cur.id
    );
    const updated = db.prepare("SELECT * FROM budget_items WHERE id = ?").get(cur.id);
    return NextResponse.json({ item: mapBudgetRow(updated!) });
  } catch (err) {
    console.error("PATCH /api/admin/budget error:", err);
    return NextResponse.json({ error: "Failed to update budget line" }, { status: 500 });
  }
}
