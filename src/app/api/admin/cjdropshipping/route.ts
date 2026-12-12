import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isCJConfigured, pushOrderToCJ } from "@/lib/cjdropshipping";
import { getDb, mapOrderRow } from "@/lib/db";
import { syncOrderToCloudPostgres } from "@/lib/postgres";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ configured: isCJConfigured() });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      orderId?: number;
      cjVariantId?: string;
      logisticName?: string;
    };
    if (!body.orderId || !body.cjVariantId) {
      return NextResponse.json(
        { error: "Provide orderId and CJdropshipping Variant ID (vid)." },
        { status: 400 }
      );
    }

    const db = getDb();
    const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(body.orderId);
    if (!row) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const order = mapOrderRow(row);
    const result = await pushOrderToCJ({
      order,
      cjVariantId: body.cjVariantId.trim(),
      logisticName: body.logisticName || "CJPacket Ordinary",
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
      message: result.rawMessage,
      order: mapped,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "CJdropshipping API push failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
