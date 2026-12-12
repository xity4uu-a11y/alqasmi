import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumber } from "@/lib/db";
import { createSafepayCheckoutSession, getSafepayConfig } from "@/lib/safepay";

export async function GET() {
  const cfg = getSafepayConfig();
  return NextResponse.json({ enabled: cfg.enabled, env: cfg.env });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { orderNumber?: string };
    if (!body.orderNumber) {
      return NextResponse.json({ error: "Missing orderNumber" }, { status: 400 });
    }
    const order = getOrderByNumber(body.orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      req.headers.get("origin") ||
      "http://localhost:3000";

    const session = await createSafepayCheckoutSession({
      orderNumber: order.order_number,
      amountPkr: order.total_pkr,
      siteUrl: origin.replace(/\/$/, ""),
    });

    return NextResponse.json(session);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Safepay session error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
