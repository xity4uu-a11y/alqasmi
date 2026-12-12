import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb, mapOrderRow } from "@/lib/db";
import { syncOrderToCloudPostgres } from "@/lib/postgres";

const patchOrderSchema = z.object({
  status: z
    .enum([
      "pending",
      "confirmed",
      "ordered_china",
      "shipped_china",
      "packed",
      "dispatched",
      "delivered",
      "returned",
    ])
    .optional(),
  courier: z.string().min(2).max(80).optional(),
  china_order_id: z.string().max(80).nullable().optional(),
  tracking_code: z.string().max(80).nullable().optional(),
  notes: z.string().max(300).nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Founder authentication required" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
    }

    const db = getDb();
    const existingRow = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(id));
    if (!existingRow) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const current = mapOrderRow(existingRow);
    const data = parsed.data;

    let trackingCode =
      data.tracking_code !== undefined ? data.tracking_code : current.tracking_code;
    if ((data.status === "shipped_china" || data.status === "dispatched") && !trackingCode) {
      trackingCode = `SPEEDAF-PK${Math.floor(100000 + Math.random() * 900000)}`;
    }

    const chinaOrderId =
      data.china_order_id !== undefined ? data.china_order_id : current.china_order_id;

    db.prepare(
      `UPDATE orders
       SET status = ?, courier = ?, china_order_id = ?, tracking_code = ?, notes = ?
       WHERE id = ?`
    ).run(
      data.status ?? current.status,
      data.courier ?? current.courier,
      chinaOrderId,
      trackingCode,
      data.notes !== undefined ? data.notes : current.notes,
      current.id
    );

    const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(current.id);
    const mapped = mapOrderRow(updated!);
    void syncOrderToCloudPostgres(mapped);
    return NextResponse.json({ order: mapped });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
