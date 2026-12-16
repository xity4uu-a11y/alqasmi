import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, mapProductRow, mapReviewRow } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { stripHtmlTags } from "@/lib/sanitize";

const reviewSchema = z.object({
  product_id: z.number().int().positive(),
  customer_name: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(50),
  rating: z.number().int().min(1).max(5),
  verified_size: z.string().trim().min(1).max(16),
  comment: z.string().trim().min(8).max(600),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`review-post:${ip}`, 5, 30 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all review fields (at least 8 characters)." },
        { status: 400 }
      );
    }

    const db = getDb();
    const data = parsed.data;
    const productRow = db.prepare("SELECT * FROM products WHERE id = ?").get(data.product_id);
    if (!productRow) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    const product = mapProductRow(productRow);
    const validSize = product.sizes.includes(data.verified_size)
      ? data.verified_size
      : product.sizes[0] || "M";

    const safeName = stripHtmlTags(data.customer_name);
    const safeCity = stripHtmlTags(data.city);
    const safeComment = stripHtmlTags(data.comment);

    if (safeName.length < 2 || safeComment.length < 8) {
      return NextResponse.json(
        { error: "Please enter valid text for your name and review." },
        { status: 400 }
      );
    }

    const result = db
      .prepare(
        `INSERT INTO reviews (product_id, customer_name, city, rating, verified_size, comment)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.product_id,
        safeName,
        safeCity,
        data.rating,
        validSize,
        safeComment
      );

    const stats = db
      .prepare("SELECT AVG(rating) as avg_rating, COUNT(*) as cnt FROM reviews WHERE product_id = ?")
      .get(data.product_id);

    if (stats) {
      db.prepare("UPDATE products SET rating = ?, review_count = ? WHERE id = ?").run(
        Math.round(Number(stats.avg_rating) * 10) / 10,
        Number(stats.cnt),
        data.product_id
      );
    }

    const created = db
      .prepare("SELECT * FROM reviews WHERE id = ?")
      .get(Number(result.lastInsertRowid));

    return NextResponse.json({ review: mapReviewRow(created!) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }
}
