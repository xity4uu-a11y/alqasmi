import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const schema = z.object({
  fullName: z.string().min(2).max(80),
  university: z.string().min(3).max(120),
  universityEmail: z.string().email(),
});

export async function POST(req: NextRequest) {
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
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const issuedCode = `UNI15-${suffix}`;

    const db = getDb();
    db.prepare(
      `INSERT INTO student_verifications (full_name, university, university_email, issued_code)
       VALUES (?, ?, ?, ?)`
    ).run(fullName.trim(), university.trim(), universityEmail.trim().toLowerCase(), issuedCode);

    db.prepare(
      `INSERT OR IGNORE INTO discount_codes (code, type, value, min_order_pkr, student_only, active, uses_count, description)
       VALUES (?, 'percent', 15, 1200, 1, 1, 0, ?)`
    ).run(issuedCode, `Verified 15% Student Pass (${university.split("—")[0].trim()})`);

    return NextResponse.json(
      {
        code: issuedCode,
        discountPct: 15,
        message: `Student Pass activated for ${fullName.trim()}! Apply ${issuedCode} at checkout for 15% off.`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/student-pass error:", err);
    return NextResponse.json({ error: "Could not issue student pass" }, { status: 500 });
  }
}
