import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { stripHtmlTags } from "@/lib/sanitize";

const schema = z.object({
  fullName: z.string().trim().min(2).max(80),
  university: z.string().trim().min(3).max(120),
  universityEmail: z.string().trim().email().max(120),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`student-pass:${ip}`, 5, 30 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many pass requests. Please wait and try again." },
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
        { error: "Please enter your full name, university, and a valid email address." },
        { status: 400 }
      );
    }

    const { fullName, university, universityEmail } = parsed.data;
    const safeName = stripHtmlTags(fullName);
    const safeUni = stripHtmlTags(university);
    const normalizedEmail = universityEmail.trim().toLowerCase();

    const db = getDb();

    // Prevent unlimited promo code creation from the same email
    const existing = db
      .prepare("SELECT issued_code FROM student_verifications WHERE university_email = ?")
      .get(normalizedEmail);

    if (existing?.issued_code) {
      const existingCode = String(existing.issued_code);
      return NextResponse.json(
        {
          code: existingCode,
          discountPct: 15,
          message: `Your pass is already active. Apply ${existingCode} at checkout for 15% off.`,
        },
        { status: 200 }
      );
    }

    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const issuedCode = `UNI15-${suffix}`;

    db.prepare(
      `INSERT INTO student_verifications (full_name, university, university_email, issued_code)
       VALUES (?, ?, ?, ?)`
    ).run(safeName, safeUni, normalizedEmail, issuedCode);

    db.prepare(
      `INSERT OR IGNORE INTO discount_codes (code, type, value, min_order_pkr, student_only, active, uses_count, description)
       VALUES (?, 'percent', 15, 1200, 1, 1, 0, ?)`
    ).run(issuedCode, `Verified 15% Student Pass (${safeUni.split("—")[0].trim()})`);

    return NextResponse.json(
      {
        code: issuedCode,
        discountPct: 15,
        message: `Student Pass activated for ${safeName}! Apply ${issuedCode} at checkout for 15% off.`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/student-pass error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Could not issue student pass" }, { status: 500 });
  }
}
