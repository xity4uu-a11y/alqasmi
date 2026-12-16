import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/auth";
import { isCJConfigured, pushOrderToCJ } from "@/lib/cjdropshipping";
import { getDb, mapOrderRow } from "@/lib/db";
import { syncOrderToCloudPostgres } from "@/lib/postgres";

const cjPushSchema = z.object({
  orderId: z.number().int().positive(),
  cjVariantId: z.string().trim().min(2).max(100),
  logisticName: z.string().trim().min(2).max(80).optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ configured: isCJConfigured() });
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
    const parsed = cjPushSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Provide valid orderId and CJdropshipping Variant ID (vid)." },
        { status: 400 }
      );
    }

    const db = getDb();
    const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(parsed.data.orderId);
    if (!row) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const order = mapOrderRow(row);
    const result = await pushOrderToCJ({
      order,
      cjVariantId: parsed.data.cjVariantId,
      logisticName: parsed.data.logisticName || "CJPacket Ordinary",
    });

    db.prepare(
      `UPDATE orders SET china_order_id = ?, status = 'ordered_china', courier = ? WHERE id = ?`
    ).run(result.cjOrderId, "CJ Packet Pakistan", order.id);

    const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id);
    const mapped = mapOrderRow(updated!);
    await syncOrderToCloudPostgres(mapped);

    return NextResponse.json({
      ok: true,
      cjOrderId: result.cjOrderId,
      message: "Order pushed to fulfillment partner.",
      order: mapped,
    });
  } catch (err) {
    console.error("POST /api/admin/cjdropshipping error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Fulfillment API push failed. Check configuration and try again." },
      { status: 400 }
    );
  }
}
