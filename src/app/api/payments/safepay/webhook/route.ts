import { NextRequest, NextResponse } from "next/server";
import { getDb, mapOrderRow } from "@/lib/db";
import { syncOrderToCloudPostgres } from "@/lib/postgres";
import { verifySafepaySignature } from "@/lib/safepay";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sig = req.headers.get("x-sfpy-signature");

    if (!verifySafepaySignature(rawBody, sig)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as {
      data?: {
        notification?: {
          metadata?: { order_id?: string };
          tracker?: string;
          state?: string;
          amount?: number;
          currency?: string;
        };
      };
    };

    const notif = payload.data?.notification;
    const orderNumber = notif?.metadata?.order_id?.trim();
    const state = notif?.state;

    if (orderNumber && state === "TRACKER_ENDED") {
      const db = getDb();
      const existingRow = db
        .prepare("SELECT * FROM orders WHERE order_number = ?")
        .get(orderNumber);

      if (!existingRow) {
        return NextResponse.json({ received: true });
      }

      const existing = mapOrderRow(existingRow);

      // Idempotency guard: only transition pending orders
      if (existing.status !== "pending") {
        return NextResponse.json({ received: true });
      }

      // Amount integrity guard: if Safepay sends an amount, ensure it matches expected PKR (or paisa)
      if (typeof notif?.amount === "number" && Number.isFinite(notif.amount)) {
        const expectedPkr = Math.round(existing.total_pkr);
        const paidMatchesPkr = Math.round(notif.amount) === expectedPkr;
        const paidMatchesPaisa = Math.round(notif.amount) === expectedPkr * 100;
        if (!paidMatchesPkr && !paidMatchesPaisa) {
          console.error(
            "Safepay webhook amount mismatch for order:",
            existing.order_number
          );
          return NextResponse.json({ error: "Payment amount mismatch" }, { status: 400 });
        }
      }

      if (notif?.currency && notif.currency.toUpperCase() !== "PKR") {
        return NextResponse.json({ error: "Invalid currency" }, { status: 400 });
      }

      db.prepare(
        `UPDATE orders SET status = 'confirmed', payment_reference = ? WHERE order_number = ? AND status = 'pending'`
      ).run(`SFPY-${notif?.tracker || "PAID"}`, existing.order_number);

      const updated = db
        .prepare("SELECT * FROM orders WHERE order_number = ?")
        .get(existing.order_number);
      if (updated) {
        await syncOrderToCloudPostgres(mapOrderRow(updated));
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Safepay webhook error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 400 });
  }
}
