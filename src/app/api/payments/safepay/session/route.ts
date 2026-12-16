import { NextRequest, NextResponse } from "next/server";
import { hasOrderReceiptAccess } from "@/lib/auth";
import { getOrderByNumber } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createSafepayCheckoutSession, getSafepayConfig } from "@/lib/safepay";
import { phonesMatchConstantTime } from "@/lib/sanitize";

function resolveSafeSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === "https:" || parsed.hostname === "localhost") {
        return parsed.origin;
      }
    } catch {
      // fall through to safe default
    }
  }
  return process.env.NODE_ENV === "production"
    ? "https://paragon-falcon.vercel.app"
    : "http://localhost:3000";
}

export async function GET() {
  const cfg = getSafepayConfig();
  return NextResponse.json({ enabled: cfg.enabled });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`safepay-session:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many payment attempts. Please wait a few minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await req.json()) as { orderNumber?: unknown; phone?: unknown };
    const orderNumber = typeof body.orderNumber === "string" ? body.orderNumber.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    if (!orderNumber) {
      return NextResponse.json({ error: "Missing order number." }, { status: 400 });
    }

    const order = getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const receiptOk = await hasOrderReceiptAccess(order.order_number);
    const phoneOk = phone ? phonesMatchConstantTime(order.phone, phone) : false;
    if (!receiptOk && !phoneOk) {
      return NextResponse.json({ error: "Order verification required." }, { status: 403 });
    }

    if (order.status !== "pending") {
      return NextResponse.json(
        { error: "Payment session can only be initiated for pending orders." },
        { status: 409 }
      );
    }

    const session = await createSafepayCheckoutSession({
      orderNumber: order.order_number,
      amountPkr: order.total_pkr,
      siteUrl: resolveSafeSiteUrl(),
    });

    return NextResponse.json(session);
  } catch (err) {
    const code = err instanceof Error ? err.message : "unknown";
    if (code === "ONLINE_PAYMENTS_UNAVAILABLE") {
      return NextResponse.json(
        { error: "Online card checkout is currently unavailable. Please use COD, JazzCash, EasyPaisa, or Bank Transfer." },
        { status: 503 }
      );
    }
    console.error("POST /api/payments/safepay/session error:", code);
    return NextResponse.json(
      { error: "Unable to initiate online payment right now. Please try again." },
      { status: 400 }
    );
  }
}
