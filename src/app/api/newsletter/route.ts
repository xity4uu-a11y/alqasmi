import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const schema = z.object({
  contact: z.string().min(5).max(120),
  channel: z.enum(["email", "whatsapp"]).default("email"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email or WhatsApp number." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `INSERT OR IGNORE INTO subscribers (contact, channel) VALUES (?, ?)`
    ).run(parsed.data.contact.trim().toLowerCase(), parsed.data.channel);

    return NextResponse.json(
      { ok: true, message: "You're on the Drop 02 early-access list. Use ALQASMI10 for 10% off today." },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}
