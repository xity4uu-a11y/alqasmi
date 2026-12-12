import { NextRequest, NextResponse } from "next/server";
import { getDb, mapOrderRow } from "@/lib/db";
import { syncOrderToCloudPostgres } from "@/lib/postgres";
import { verifySafepaySignature } from "@/lib/safepay";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sig = req.headers.get("x-sfpy-signature");

    if (!verifySafepaySignature(rawBody, sig)) {
      return NextResponse.json({ error: "Invalid Safepay signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as {
      data?: {
        notification?: {
          metadata?: { order_id?: string };
          tracker?: string;
          state?: string;
        };
      };
    };

    const notif = payload.data?.notification;
    const orderNumber = notif?.metadata?.order_id;
    const state = notif?.state;

    if (orderNumber && state === "TRACKER_ENDED") {
      const db = getDb();
      db.prepare(
        `UPDATE orders SET status = 'confirmed', payment_reference = ? WHERE order_number = ?`
      ).run(`SFPY-${notif?.tracker || "PAID"}`, orderNumber);

      const updated = db
        .prepare("SELECT * FROM orders WHERE order_number = ?")
        .get(orderNumber);
      if (updated) {
        await syncOrderToCloudPostgres(mapOrderRow(updated));
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Safepay webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 400 });
  }
}
