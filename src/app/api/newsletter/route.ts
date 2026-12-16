import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  contact: z.string().trim().min(5).max(120),
  channel: z.enum(["email", "whatsapp"]).default("email"),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`newsletter:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many subscription attempts. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a valid email or WhatsApp number." },
        { status: 400 }
      );
    }

    const normalized = parsed.data.contact.trim().toLowerCase();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
    const digits = normalized.replace(/\D/g, "");
    const isPhone = digits.length >= 10 && digits.length <= 15;

    if (!isEmail && !isPhone) {
      return NextResponse.json(
        { error: "Please enter a valid email address or Pakistani mobile number." },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare(
      `INSERT OR IGNORE INTO subscribers (contact, channel) VALUES (?, ?)`
    ).run(normalized, isEmail ? "email" : "whatsapp");

    return NextResponse.json(
      {
        ok: true,
        message: "You're on the Drop 02 early-access list. Use FALCON10 for 10% off today.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/newsletter error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}
