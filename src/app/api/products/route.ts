import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, isSameOriginRequest } from "@/lib/auth";
import { USD_TO_PKR } from "@/lib/constants";
import { getAllProducts, getDb, mapProductRow } from "@/lib/db";
import { toPublicProduct } from "@/lib/sanitize";

const createProductSchema = z.object({
  name: z.string().min(3),
  sku: z.string().min(3),
  category: z.enum(["men", "women", "unisex"]),
  item_type: z.enum([
    "Outerwear",
    "Tailoring",
    "Knitwear",
    "Shirt",
    "Polo",
    "Dress",
    "Trousers",
    "Shacket",
    "Hoodie",
    "Footwear",
    "Leather Slides",
    "Fine Jewelry",
    "Cashmere Cap",
    "Leather Goods",
    "Bag",
    "Cap",
    "Denim Jacket",
    "Graphic Tee",
    "Oversize Tee",
    "Cargo Pants",
  ]),
  price_pkr: z.number().int().positive(),
  lama_benchmark_pkr: z.number().int().positive(),
  unit_cost_cny: z.number().positive().optional(),
  unit_cost_usd: z.number().positive().optional(),
  china_shipping_pkr: z.number().int().min(0).default(750),
  landed_cost_pkr: z.number().int().positive(),
  source_platform: z.string().default("Made-in-China.com"),
  source_url: z.string().default(""),
  dropship_search_url: z.string().default(""),
  moq_note: z.string().default("Direct Dropship Ready"),
  lama_style_match: z.string().default("Lama Contemporary High-Street"),
  description: z.string().min(10),
  fabric_spec: z.string().min(3),
  fit_notes: z.string().default("Relaxed architectural fit."),
  origin_city: z.string().default("Guangzhou, China"),
  supplier_name: z.string().default("Guangdong Audited Apparel Co."),
  image: z.string().default("/images/prod-graphic-tee.jpg"),
  badge: z.string().nullable().optional(),
  stock: z.record(z.string(), z.number().int().min(0)).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const itemType = searchParams.get("type");
    const q = searchParams.get("q")?.toLowerCase().trim();
    const sort = searchParams.get("sort") || "featured";

    let products = getAllProducts();

    if (category && category !== "all") {
      products = products.filter((p) => p.category === category);
    }

    if (itemType && itemType !== "all") {
      products = products.filter((p) => p.item_type === itemType);
    }

    if (q) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.item_type.toLowerCase().includes(q) ||
          p.fabric_spec.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sort === "price_asc") {
      products.sort((a, b) => a.price_pkr - b.price_pkr);
    } else if (sort === "price_desc") {
      products.sort((a, b) => b.price_pkr - a.price_pkr);
    } else if (sort === "rating") {
      products.sort((a, b) => b.rating - a.rating);
    }

    const adminScope = searchParams.get("scope") === "admin" && (await isAdminAuthenticated());
    return NextResponse.json({
      products: adminScope ? products : products.map(toPublicProduct),
    });
  } catch (err) {
    console.error("GET /api/products error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug =
      data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Math.floor(100 + Math.random() * 900);

    const stock =
      data.stock ??
      (data.item_type === "Cap" ||
      data.item_type === "Cashmere Cap" ||
      data.item_type === "Bag" ||
      data.item_type === "Leather Goods"
        ? { OS: 15 }
        : data.item_type === "Fine Jewelry"
        ? { "45 cm": 15, "50 cm": 20, "55 cm": 15 }
        : data.item_type === "Footwear" || data.item_type === "Leather Slides"
        ? { "EU 40": 10, "EU 41": 12, "EU 42": 15, "EU 43": 15, "EU 44": 10 }
        : { S: 12, M: 15, L: 15, XL: 10 });
    const sizes = Object.keys(stock);
    const colors = [
      { name: "Obsidian", hex: "#171717" },
      { name: "Alabaster", hex: "#F2F0EA" },
    ];

    const unitUsd = data.unit_cost_usd ?? Number(((data.landed_cost_pkr - data.china_shipping_pkr) / USD_TO_PKR).toFixed(2));
    const unitCny = data.unit_cost_cny ?? Number((unitUsd * 7.2).toFixed(1));
    const dropshipSearch =
      data.dropship_search_url ||
      `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(data.name)}`;

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO products (
          slug, sku, name, category, item_type, price_pkr, lama_benchmark_pkr,
          unit_cost_cny, unit_cost_usd, china_shipping_pkr, landed_cost_pkr,
          source_platform, source_url, dropship_search_url, moq_note,
          lama_style_match, delivery_window, description, fabric_spec, fit_notes,
          origin_city, supplier_name, colors_json, sizes_json, images_json,
          stock_json, rating, review_count, badge, featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '10-15 Working Days (Direct from China)', ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, ?, 1)`
      )
      .run(
        slug,
        data.sku.toUpperCase(),
        data.name,
        data.category,
        data.item_type,
        data.price_pkr,
        data.lama_benchmark_pkr,
        unitCny,
        unitUsd,
        data.china_shipping_pkr,
        data.landed_cost_pkr,
        data.source_platform,
        data.source_url,
        dropshipSearch,
        data.moq_note,
        data.lama_style_match,
        data.description,
        data.fabric_spec,
        data.fit_notes,
        data.origin_city,
        data.supplier_name,
        JSON.stringify(colors),
        JSON.stringify(sizes),
        JSON.stringify([data.image]),
        JSON.stringify(stock),
        data.badge ?? "NEW DROP"
      );

    const created = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(Number(result.lastInsertRowid));

    return NextResponse.json({ product: mapProductRow(created!) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to create product (SKU may already exist)" },
      { status: 400 }
    );
  }
}
