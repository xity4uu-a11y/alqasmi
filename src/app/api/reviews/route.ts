import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, mapReviewRow } from "@/lib/db";

const reviewSchema = z.object({
  product_id: z.number().int().positive(),
  customer_name: z.string().min(2).max(80),
  city: z.string().min(2).max(50),
  rating: z.number().int().min(1).max(5),
  verified_size: z.string().min(1).max(10),
  comment: z.string().min(8).max(600),
});

export async function POST(req: NextRequest) {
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
    const product = db.prepare("SELECT id FROM products WHERE id = ?").get(data.product_id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const result = db
      .prepare(
        `INSERT INTO reviews (product_id, customer_name, city, rating, verified_size, comment)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.product_id,
        data.customer_name.trim(),
        data.city.trim(),
        data.rating,
        data.verified_size.trim(),
        data.comment.trim()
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
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }
}
