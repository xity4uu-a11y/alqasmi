import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/auth";
import { getDb, getReviewsForProduct, mapProductRow } from "@/lib/db";
import { syncProductToCloudPostgres } from "@/lib/postgres";
import { toPublicProduct } from "@/lib/sanitize";

const patchProductSchema = z.object({
  price_pkr: z.number().int().positive().optional(),
  lama_benchmark_pkr: z.number().int().positive().optional(),
  unit_cost_usd: z.number().positive().optional(),
  china_shipping_pkr: z.number().int().min(0).optional(),
  landed_cost_pkr: z.number().int().positive().optional(),
  source_url: z.string().optional(),
  stock: z.record(z.string(), z.number().int().min(0)).optional(),
  badge: z.string().nullable().optional(),
  featured: z.boolean().optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = getDb();
    const row = /^\d+$/.test(id)
      ? db.prepare("SELECT * FROM products WHERE id = ?").get(Number(id))
      : db.prepare("SELECT * FROM products WHERE slug = ?").get(id);

    if (!row) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const product = mapProductRow(row);
    const reviews = getReviewsForProduct(product.id);
    const { searchParams } = new URL(req.url);
    const adminScope = searchParams.get("scope") === "admin" && (await isAdminAuthenticated());

    return NextResponse.json({
      product: adminScope ? product : toPublicProduct(product),
      reviews,
    });
  } catch (err) {
    console.error("GET /api/products/[id] error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
    }
    const productId = Number(id);

    const body = await req.json();
    const parsed = patchProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }

    const db = getDb();
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const current = mapProductRow(existing);
    const data = parsed.data;

    db.prepare(
      `UPDATE products
       SET price_pkr = ?, lama_benchmark_pkr = ?, unit_cost_usd = ?,
           china_shipping_pkr = ?, landed_cost_pkr = ?, source_url = ?,
           stock_json = ?, badge = ?, featured = ?
       WHERE id = ?`
    ).run(
      data.price_pkr ?? current.price_pkr,
      data.lama_benchmark_pkr ?? current.lama_benchmark_pkr,
      data.unit_cost_usd ?? current.unit_cost_usd,
      data.china_shipping_pkr ?? current.china_shipping_pkr,
      data.landed_cost_pkr ?? current.landed_cost_pkr,
      data.source_url !== undefined ? data.source_url : current.source_url,
      JSON.stringify(data.stock ?? current.stock),
      data.badge !== undefined ? data.badge : current.badge,
      data.featured !== undefined ? (data.featured ? 1 : 0) : (current.featured ? 1 : 0),
      current.id
    );

    const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(current.id);
    const mapped = mapProductRow(updated!);
    void syncProductToCloudPostgres(mapped);
    return NextResponse.json({ product: mapped });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}
