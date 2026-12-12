import fs from "fs";
import path from "path";
import { createRequire } from "module";
import type {
  BudgetItem,
  DiscountCode,
  LandedCostScenario,
  Order,
  OrderItem,
  Product,
  Review,
  RoadmapTask,
  Supplier,
} from "./types";

interface SQLiteStatement {
  all(...params: unknown[]): Record<string, unknown>[];
  get(...params: unknown[]): Record<string, unknown> | undefined;
  run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint };
}

interface SQLiteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SQLiteStatement;
}

const nodeRequire = createRequire(import.meta.url);
const globalDb = globalThis as unknown as { __pfDb?: SQLiteDatabase };

export function getDb(): SQLiteDatabase {
  if (globalDb.__pfDb) {
    return globalDb.__pfDb;
  }

  const dataDir = process.env.VERCEL
    ? "/tmp/paragon-falcon-data"
    : path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "paragon-falcon.db");
  const { DatabaseSync } = nodeRequire("node:sqlite") as {
    DatabaseSync: new (filename: string) => SQLiteDatabase;
  };

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initializeSchema(db);
  seedDatabaseIfEmpty(db);

  globalDb.__pfDb = db;
  return db;
}

function initializeSchema(db: SQLiteDatabase) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      item_type TEXT NOT NULL,
      price_pkr INTEGER NOT NULL,
      lama_benchmark_pkr INTEGER NOT NULL,
      unit_cost_cny REAL NOT NULL,
      unit_cost_usd REAL NOT NULL DEFAULT 0,
      china_shipping_pkr INTEGER NOT NULL DEFAULT 3500,
      landed_cost_pkr INTEGER NOT NULL,
      source_platform TEXT NOT NULL DEFAULT 'China MOQ-1 Ready-to-Ship Atelier',
      source_url TEXT NOT NULL DEFAULT '',
      dropship_search_url TEXT NOT NULL DEFAULT '',
      moq_note TEXT NOT NULL DEFAULT 'TRUE MOQ 1 — Fixed Single-Piece Price',
      lama_style_match TEXT NOT NULL DEFAULT '',
      delivery_window TEXT NOT NULL DEFAULT '6-9 Working Days (Insured Air)',
      model_info TEXT NOT NULL DEFAULT 'Model is 6''1" (185 cm) · wearing Size L',
      description TEXT NOT NULL,
      fabric_spec TEXT NOT NULL,
      fit_notes TEXT NOT NULL,
      origin_city TEXT NOT NULL,
      supplier_name TEXT NOT NULL,
      colors_json TEXT NOT NULL,
      sizes_json TEXT NOT NULL,
      images_json TEXT NOT NULL,
      stock_json TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 4.9,
      review_count INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      city TEXT NOT NULL,
      rating INTEGER NOT NULL,
      verified_size TEXT NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_reference TEXT,
      subtotal_pkr INTEGER NOT NULL,
      discount_code TEXT,
      discount_pkr INTEGER NOT NULL DEFAULT 0,
      shipping_pkr INTEGER NOT NULL DEFAULT 0,
      total_pkr INTEGER NOT NULL,
      supplier_cost_pkr INTEGER NOT NULL DEFAULT 0,
      net_profit_pkr INTEGER NOT NULL DEFAULT 0,
      courier TEXT NOT NULL,
      china_order_id TEXT,
      tracking_code TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      items_json TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      specialty TEXT NOT NULL,
      platform TEXT NOT NULL,
      moq_pcs INTEGER NOT NULL,
      unit_cost_cny_min REAL NOT NULL,
      unit_cost_cny_max REAL NOT NULL,
      lead_time_days INTEGER NOT NULL,
      sample_status TEXT NOT NULL DEFAULT 'not_contacted',
      contact_handle TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 4.9,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS roadmap_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phase TEXT NOT NULL,
      week_label TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      due_day INTEGER NOT NULL,
      owner_note TEXT
    );

    CREATE TABLE IF NOT EXISTS budget_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      item_name TEXT NOT NULL,
      planned_pkr INTEGER NOT NULL,
      lean_pkr INTEGER NOT NULL,
      actual_pkr INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'planned',
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS discount_codes (
      code TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      value INTEGER NOT NULL,
      min_order_pkr INTEGER NOT NULL DEFAULT 0,
      student_only INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      uses_count INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS student_verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      university TEXT NOT NULL,
      university_email TEXT NOT NULL,
      issued_code TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contact TEXT UNIQUE NOT NULL,
      channel TEXT NOT NULL DEFAULT 'email',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS landed_cost_scenarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      product_name TEXT NOT NULL,
      qty INTEGER NOT NULL,
      unit_price_cny REAL NOT NULL,
      exchange_rate REAL NOT NULL,
      shipping_mode TEXT NOT NULL,
      freight_pkr INTEGER NOT NULL,
      customs_pct REAL NOT NULL,
      packaging_pkr INTEGER NOT NULL,
      selling_price_pkr INTEGER NOT NULL,
      lama_price_pkr INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function aliUrl(q: string): string {
  return `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(q)}`;
}

function alibabaSingleUrl(q: string): string {
  return `https://www.alibaba.com/trade/search?SearchText=${encodeURIComponent(q)}&minOrderQty=1`;
}

function seedDatabaseIfEmpty(db: SQLiteDatabase) {
  const row = db.prepare("SELECT COUNT(*) as count FROM products").get();
  if (row && Number(row.count) > 0) return;

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, sku, name, category, item_type, price_pkr, lama_benchmark_pkr,
      unit_cost_cny, unit_cost_usd, china_shipping_pkr, landed_cost_pkr,
      source_platform, source_url, dropship_search_url, moq_note,
      lama_style_match, delivery_window, model_info, description, fabric_spec, fit_notes,
      origin_city, supplier_name, colors_json, sizes_json, images_json,
      stock_json, rating, review_count, badge, featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // 24 ULTRA-LUXURY ELITE PIECES — 100% TRUE MOQ = 1 SINGLE-PIECE ORDERABLE FROM CHINA
  // Pricing Formula: Landed Cost = (MOQ-1 Single Unit USD * 280) + Insured DDP Air + Rigid Magnetic Box + Local White-Glove
  const seedProducts = [
    // ── WOMEN'S MAISON EDIT (8 ULTRA-LUXURY PIECES: PF-01 .. PF-08) ───────────
    [
      "ivory-double-faced-wool-trench",
      "PF-01",
      "Ivory Double-Faced Wool-Cashmere Trench Coat",
      "women",
      "Outerwear",
      42500,
      78000,
      417.6,
      58.0,
      5350,
      21590,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("women double faced wool cashmere belted long trench coat ivory"),
      aliUrl("double faced wool cashmere belted long trench coat luxury ivory"),
      "TRUE MOQ 1 — Fixed $58 single-piece price (No bulk required)",
      "Loro Piana / Max Mara Double-Faced Atelier Coat",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'8" (173 cm) · wearing Size S',
      "Hand-finished double-faced Australian merino wool and cashmere-blend trench coat with horn-tone buttons, architectural storm lapels, and an elongated self-tie belt. Individually inspected before dispatch in a rigid Paragon Falcon garment box.",
      "620gsm Double-Faced Merino Wool & Cashmere Blend · Hand-Felled Seams",
      "Fluid quiet-luxury drape with room for fine cashmere layering underneath.",
      "Tongxiang, Zhejiang, China",
      "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
      JSON.stringify([
        { name: "Warm Ivory", hex: "#E5DDD0" },
        { name: "Camel Sand", hex: "#C2AA8A" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-trench.jpg"]),
      JSON.stringify({ S: 12, M: 16, L: 14, XL: 8 }),
      5.0,
      14,
      "CASHMERE BLEND",
      1,
    ],
    [
      "espresso-structured-wool-blazer",
      "PF-02",
      "Espresso Structured Tailored Wool Blazer",
      "women",
      "Tailoring",
      32500,
      62000,
      316.8,
      44.0,
      4900,
      17220,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("women luxury espresso brown virgin wool tailored single breasted blazer"),
      aliUrl("luxury tailored virgin wool structured blazer brown minimalist"),
      "TRUE MOQ 1 — Fixed $44 single-piece price (No bulk required)",
      "The Row / Saint Laurent Architectural Tailoring",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'7" (170 cm) · wearing Size S',
      "Single-breasted Italian-inspired blazer cut from crisp espresso virgin-wool suiting with sculpted shoulders, cupro satin half-lining, and natural horn button closure. Effortlessly commands boardrooms and evening dinners across Karachi and Lahore.",
      "380gsm Virgin Wool Suiting · Bemberg Cupro Lining",
      "Tailored shoulder line with an elongating straight torso drape.",
      "Hangzhou, Zhejiang, China",
      "Hangzhou Sartorial Tailoring Studio (MOQ 1)",
      JSON.stringify([
        { name: "Deep Espresso", hex: "#3B2B23" },
        { name: "Midnight Noir", hex: "#141414" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-blazer.jpg"]),
      JSON.stringify({ S: 14, M: 18, L: 12, XL: 8 }),
      4.9,
      11,
      "ATELIER TAILORING",
      1,
    ],
    [
      "champagne-silk-crepe-shirt-dress",
      "PF-03",
      "Champagne Silk-Crepe Belted Midi Dress",
      "women",
      "Dress",
      24500,
      48000,
      237.6,
      33.0,
      3800,
      13040,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("women mulberry silk crepe belted minimalist midi shirt dress champagne"),
      aliUrl("silk crepe minimalist belted midi shirt dress luxury champagne"),
      "TRUE MOQ 1 — Fixed $33 single-piece price (No bulk required)",
      "The Row / Loro Piana Fluid Evening Resort Dress",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'8" (173 cm) · wearing Size S',
      "Luminous champagne midi shirt dress woven from fluid mulberry silk-viscose crepe with concealed mother-of-pearl placket and tonal sash belt. Moves with effortless liquid grace at daytime luncheons and evening soirées.",
      "Mulberry Silk & Heavy Matt Crepe Blend · Concealed Shell Buttons",
      "Fluid belted waist silhouette; adjustable drape for every stature.",
      "Suzhou, Jiangsu, China",
      "Suzhou Fine Silk & Crepe Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Champagne Silk", hex: "#E4D7C3" },
        { name: "Alabaster Ivory", hex: "#F4F0E8" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-shirt-dress.jpg"]),
      JSON.stringify({ S: 15, M: 18, L: 12, XL: 8 }),
      4.9,
      10,
      "SILK CREPE",
      0,
    ],
    [
      "sand-cashmere-rib-cardigan",
      "PF-04",
      "Sand Fine-Rib Cashmere-Blend Cardigan",
      "women",
      "Knitwear",
      22500,
      44000,
      216.0,
      30.0,
      3750,
      12150,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("women cashmere merino fine rib luxury button cardigan sand beige"),
      aliUrl("cashmere merino fine rib button cardigan luxury sand oatmeal"),
      "TRUE MOQ 1 — Fixed $30 single-piece price (No bulk required)",
      "Brunello Cucinelli / Loro Piana Featherweight Knit",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'7" (170 cm) · wearing Size S',
      "Feather-soft fine-rib knit cardigan spun from Mongolian cashmere and extrafine merino yarn with horn-finish tonal buttons. Designed to drape effortlessly over silk separates or tailored wide trousers.",
      "12-Gauge Cashmere & Extrafine Merino Blend · Tonal Buttons",
      "Soft relaxed silhouette; true to size.",
      "Inner Mongolia / Tongxiang, China",
      "Ordos & Tongxiang Fine Knit House (MOQ 1)",
      JSON.stringify([
        { name: "Warm Sand", hex: "#D6C5AF" },
        { name: "Oyster Cream", hex: "#EFECE4" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-cardigan.jpg"]),
      JSON.stringify({ S: 14, M: 16, L: 14, XL: 8 }),
      4.9,
      9,
      "FINE CASHMERE",
      0,
    ],
    [
      "charcoal-velour-suede-shacket",
      "PF-05",
      "Charcoal Oversized Velour-Suede Shacket",
      "women",
      "Shacket",
      28500,
      54000,
      280.8,
      39.0,
      4500,
      15420,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("women luxury charcoal matte velour suede oversized shirt jacket"),
      aliUrl("luxury matte suede oversized shacket jacket women charcoal"),
      "TRUE MOQ 1 — Fixed $39 single-piece price (No bulk required)",
      "Prada / Khaite Architectural Matte Suede Layer",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'8" (173 cm) · wearing Size S',
      "Sculptural oversized shirt-jacket tailored in velvety matte Italian-touch micro-suede with twin utility chest pockets, horn snaps, and clean topstitching. An instant architectural outer layer for crisp winter evenings.",
      "440gsm Matte Brushed Velour-Suede · Satin Interior Yoke",
      "Intentional dropped-shoulder oversized cut; take true size.",
      "Guangzhou, Guangdong, China",
      "Guangzhou Huadu Suede & Leather Studio (MOQ 1)",
      JSON.stringify([
        { name: "Charcoal Slate", hex: "#3A3B3D" },
        { name: "Warm Taupe", hex: "#9E8D7B" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-suede-shacket.jpg"]),
      JSON.stringify({ S: 12, M: 16, L: 12, XL: 8 }),
      4.9,
      8,
      "LIMITED EDITION",
      0,
    ],
    [
      "taupe-pleated-wide-trousers",
      "PF-06",
      "Taupe Double-Pleated Italian-Drape Trousers",
      "women",
      "Trousers",
      18500,
      36000,
      172.8,
      24.0,
      3500,
      10220,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("women luxury high waist double pleated wide leg wool blend trousers taupe"),
      aliUrl("high waist double pleated wide leg tailored wool blend trousers taupe"),
      "TRUE MOQ 1 — Fixed $24 single-piece price (No bulk required)",
      "The Row / Toteme Elongated Tailored Trouser",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'7" (170 cm) · wearing Size S',
      "High-rise tailored trousers cut with deep front double pleats, extended hook-and-bar waistband, and razor-pressed creases that create an unbroken fluid line over slides or loafers.",
      "320gsm Tropical Wool-Twill Blend · Crease-Resistant Finish",
      "High waist with relaxed full-length wide leg.",
      "Dongguan, Guangdong, China",
      "Dongguan Sartorial Trouser Workshop (MOQ 1)",
      JSON.stringify([
        { name: "Stone Taupe", hex: "#9B9082" },
        { name: "Obsidian Black", hex: "#181818" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-pleated-trousers.jpg"]),
      JSON.stringify({ S: 16, M: 20, L: 14, XL: 8 }),
      4.9,
      13,
      "TAILORED DRAPE",
      0,
    ],
    [
      "cognac-calfskin-resort-slides",
      "PF-07",
      "Cognac Full-Grain Calfskin Atelier Slides",
      "women",
      "Leather Slides",
      19500,
      38000,
      194.4,
      27.0,
      3600,
      11160,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("women genuine full grain calfskin leather luxury resort flat slides cognac"),
      aliUrl("women genuine calfskin leather hand stitched flat resort slides sandals cognac"),
      "TRUE MOQ 1 — Fixed $27 single-piece price (No bulk required)",
      "Hermès Oran / The Row Sculpted Leather Chappal",
      "6-9 Working Days (Insured DDP Air)",
      "True to EU sizing · Hand-stitched full-grain calfskin",
      "Minimalist resort leather slides handcrafted from supple vegetable-tanned cognac full-grain calfskin with contrast saddle stitching and a stacked natural leather outsole. Designed for effortless Clifton, Gulberg, and resort dressing.",
      "100% Full-Grain Vegetable-Tanned Calfskin · Stitched Leather Sole",
      "Supple unlined calfskin molds gently to the foot; size up if between sizes.",
      "Wenzhou, Zhejiang, China",
      "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Warm Cognac", hex: "#9C5A2C" },
        { name: "Noir Calfskin", hex: "#191919" },
      ]),
      JSON.stringify(["EU 37", "EU 38", "EU 39", "EU 40"]),
      JSON.stringify(["/images/prod-women-chappal.jpg"]),
      JSON.stringify({ "EU 37": 12, "EU 38": 16, "EU 39": 16, "EU 40": 10 }),
      5.0,
      16,
      "FULL-GRAIN CALFSKIN",
      1,
    ],
    [
      "18k-gold-herringbone-necklace",
      "PF-08",
      "18K PVD Gold Fluid Herringbone Necklace",
      "women",
      "Fine Jewelry",
      14500,
      28000,
      108.0,
      15.0,
      2150,
      6350,
      "Shenzhen Shuibei MOQ-1 Jewelry Atelier",
      alibabaSingleUrl("18k vacuum PVD gold waterproof flat herringbone snake chain necklace luxury"),
      aliUrl("18k PVD gold waterproof flat herringbone snake chain necklace 316L"),
      "TRUE MOQ 1 — Fixed $15 single-piece price (No bulk required)",
      "Cartier / Mejuri Liquid-Gold Collarbone Chain",
      "5-8 Working Days (Insured DDP Air)",
      "4.5 mm Fluid Ribbon Width · Velvet Presentation Box Included",
      "Liquid-smooth flat herringbone collarbone chain finished in triple-layer 18K Vacuum PVD Gold over surgical 316L titanium steel. 100% waterproof, perfume-safe, and engineered to hold its warm 18K luster in coastal humidity.",
      "Triple-Layer 18K Vacuum PVD Gold · 316L Surgical Core · Lobster Clasp",
      "Available in 45 cm (collarbone) and 50 cm (draped) lengths.",
      "Shenzhen, Guangdong, China",
      "Shenzhen Shuibei Vacuum PVD Fine Jewelry House (MOQ 1)",
      JSON.stringify([
        { name: "18K Warm Gold", hex: "#D4AF37" },
      ]),
      JSON.stringify(["45 cm", "50 cm"]),
      JSON.stringify(["/images/prod-women-necklace.jpg"]),
      JSON.stringify({ "45 cm": 20, "50 cm": 18 }),
      5.0,
      15,
      "18K PVD GOLD",
      1,
    ],

    // ── MEN'S MAISON EDIT (8 ULTRA-LUXURY PIECES: PF-09 .. PF-16) ─────────────
    [
      "slate-double-faced-wool-overcoat",
      "PF-09",
      "Slate Double-Faced Wool-Cashmere Overcoat",
      "men",
      "Outerwear",
      44500,
      82000,
      439.2,
      61.0,
      5450,
      22530,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("men luxury double faced wool cashmere tailored long overcoat charcoal"),
      aliUrl("men luxury double faced wool cashmere tailored single breasted overcoat charcoal"),
      "TRUE MOQ 1 — Fixed $61 single-piece price (No bulk required)",
      "Loro Piana / Tom Ford Sartorial Overcoat",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 6\'2" (188 cm) · wearing Size L',
      "Commanding single-breasted tailored overcoat crafted from 680gsm double-faced charcoal-slate wool and cashmere. Built with structured canvas lapels, satin sleeve lining, and razor-clean architectural sweep.",
      "680gsm Double-Faced Merino Wool & Cashmere · Horn Buttons",
      "Structured shoulder cut to glide effortlessly over cashmere knits or bespoke suiting.",
      "Tongxiang, Zhejiang, China",
      "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
      JSON.stringify([
        { name: "Charcoal Slate", hex: "#2E3033" },
        { name: "Midnight Navy", hex: "#1A2230" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-overcoat.jpg"]),
      JSON.stringify({ S: 10, M: 16, L: 18, XL: 10 }),
      5.0,
      18,
      "FLAGSHIP ATELIER",
      1,
    ],
    [
      "camel-velour-suede-harrington-bomber",
      "PF-10",
      "Camel Velour-Suede Harrington Bomber",
      "men",
      "Outerwear",
      34500,
      65000,
      338.4,
      47.0,
      5200,
      18360,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("men luxury camel suede zip harrington blouson bomber jacket"),
      aliUrl("men luxury camel suede harrington zip bomber jacket minimalist"),
      "TRUE MOQ 1 — Fixed $47 single-piece price (No bulk required)",
      "Tom Ford / Brunello Cucinelli Suede Blouson",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 6\'1" (185 cm) · wearing Size L',
      "Refined cropped Harrington blouson sculpted in velvety matte camel velour-suede with solid brushed palladium two-way zipper, point collar, and knitted tonal ribbing. The quintessential old-money evening jacket.",
      "460gsm Velour-Suede · Brushed Palladium Hardware · Satin Lined",
      "Clean cropped waist sitting cleanly over pleated tailored trousers.",
      "Guangzhou, Guangdong, China",
      "Guangzhou Huadu Suede & Leather Studio (MOQ 1)",
      JSON.stringify([
        { name: "Warm Camel", hex: "#B98E62" },
        { name: "Espresso Suede", hex: "#4A3629" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-suede-bomber.jpg"]),
      JSON.stringify({ S: 12, M: 18, L: 16, XL: 10 }),
      5.0,
      15,
      "QUIET LUXURY",
      1,
    ],
    [
      "ecru-linen-silk-camp-shirt",
      "PF-11",
      "Ecru Italian-Weave Linen-Silk Camp Shirt",
      "men",
      "Shirt",
      16500,
      32000,
      151.2,
      21.0,
      3100,
      8980,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("men luxury vertical textured linen silk blend camp collar resort shirt ecru"),
      aliUrl("men textured vertical weave linen camp collar luxury resort shirt cream"),
      "TRUE MOQ 1 — Fixed $21 single-piece price (No bulk required)",
      "Loro Piana / Zegna Riviera Resort Shirt",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 6\'1" (185 cm) · wearing Size L',
      "Our signature Paragon Falcon collar-tag silhouette — woven in breathable ecru vertical-rib Belgian flax linen and mulberry silk with an open Riviera camp collar and genuine mother-of-pearl buttons. Engineered for coastal Karachi evenings and summer escapes.",
      "215gsm Vertical-Weave Flax Linen & Silk Blend · Mother-of-Pearl Buttons",
      "Relaxed tailored resort drape with straight hem.",
      "Hangzhou, Zhejiang, China",
      "Suzhou & Hangzhou Fine Shirting Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Raw Ecru", hex: "#EBE5D8" },
        { name: "Obsidian Noir", hex: "#1A1A1A" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-linen-shirt.jpg"]),
      JSON.stringify({ S: 16, M: 22, L: 20, XL: 12 }),
      5.0,
      19,
      "SIGNATURE PIECE",
      1,
    ],
    [
      "stone-cashmere-merino-half-zip",
      "PF-12",
      "Stone Heavy-Gauge Cashmere-Merino Half-Zip",
      "men",
      "Knitwear",
      24500,
      46000,
      237.6,
      33.0,
      4000,
      13240,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("men luxury heavy ribbed cashmere merino wool half zip funnel neck sweater"),
      aliUrl("men heavy ribbed cashmere merino wool half zip knit pullover beige stone"),
      "TRUE MOQ 1 — Fixed $33 single-piece price (No bulk required)",
      "Brunello Cucinelli / Loro Piana Ribbed Half-Zip",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 6\'1" (185 cm) · wearing Size L',
      "Substantial 5-gauge fisherman-rib half-zip pullover knitted from Australian merino wool and cashmere with a brushed silver metal puller and standing funnel collar. Unmistakable old-money layering under tailored overcoats.",
      "5-Gauge Extrafine Merino & Cashmere Blend · Brushed Metal Zipper",
      "Structured modern fit with clean ribbed waist and cuffs.",
      "Inner Mongolia / Tongxiang, China",
      "Ordos & Tongxiang Fine Knit House (MOQ 1)",
      JSON.stringify([
        { name: "Warm Stone", hex: "#C8BEB0" },
        { name: "Charcoal Heather", hex: "#3D3E40" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-halfzip.jpg"]),
      JSON.stringify({ S: 14, M: 18, L: 16, XL: 10 }),
      4.9,
      12,
      "MERINO CASHMERE",
      0,
    ],
    [
      "noir-silk-knit-resort-polo",
      "PF-13",
      "Noir Open-Collar Silk-Knit Resort Polo",
      "men",
      "Polo",
      17500,
      34000,
      165.6,
      23.0,
      3200,
      9640,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("men luxury open collar knitted silk cotton waffle polo shirt black"),
      aliUrl("men luxury open collar textured knitted resort polo shirt black"),
      "TRUE MOQ 1 — Fixed $23 single-piece price (No bulk required)",
      "Zegna / Tom Ford Buttonless Knit Resort Polo",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 6\'0" (183 cm) · wearing Size M',
      "Buttonless open-placket resort polo flat-knitted in breathable mercerized cotton-silk micro-waffle texture. Pairs seamlessly under tailored blazers or solo with dark pleated trousers.",
      "275gsm Mercerized Cotton & Silk Micro-Knit · Ribbed Trim",
      "Refined tailored-relaxed fit; true to size.",
      "Shantou, Guangdong, China",
      "Shantou Fine Flat-Knit Studio (MOQ 1)",
      JSON.stringify([
        { name: "Jet Noir", hex: "#141414" },
        { name: "Ivory Cream", hex: "#EDE8DD" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-relaxed-polo.jpg"]),
      JSON.stringify({ S: 14, M: 20, L: 18, XL: 10 }),
      4.9,
      11,
      "SILK-COTTON KNIT",
      0,
    ],
    [
      "sand-suede-walk-loafers",
      "PF-14",
      "Sand-Taupe Water-Repellent Suede Loafers",
      "men",
      "Footwear",
      26500,
      52000,
      259.2,
      36.0,
      4450,
      14530,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("men luxury genuine suede slip on summer walk loafers white rubber sole"),
      aliUrl("men luxury water repellent suede slip on loafers white sole sand taupe"),
      "TRUE MOQ 1 — Fixed $36 single-piece price (No bulk required)",
      "Loro Piana Summer Walk Unlined Suede Loafer",
      "6-9 Working Days (Insured DDP Air)",
      "True to Italian EU sizing · Includes cotton dustbags & shoe horn",
      "The global quiet-luxury icon — unlined, ultra-supple water-repellent sand-taupe calfskin suede slip-on loafers crafted with hand-whipped apron stitching and a signature light ivory natural latex grip sole.",
      "100% Water-Repellent Italian-Spec Calf Suede · Natural Latex Outsole",
      "Unlined featherweight construction molds naturally to bare feet or no-show socks.",
      "Wenzhou, Zhejiang, China",
      "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Sand Taupe", hex: "#C7B8A1" },
        { name: "Deep Navy Suede", hex: "#1E2837" },
      ]),
      JSON.stringify(["EU 40", "EU 41", "EU 42", "EU 43", "EU 44"]),
      JSON.stringify(["/images/prod-suede-loafers.jpg"]),
      JSON.stringify({ "EU 40": 10, "EU 41": 14, "EU 42": 18, "EU 43": 16, "EU 44": 10 }),
      5.0,
      21,
      "WATER-REPELLENT SUEDE",
      1,
    ],
    [
      "espresso-calfskin-atelier-slides",
      "PF-15",
      "Espresso Hand-Stitched Calfskin Slides",
      "men",
      "Leather Slides",
      21500,
      42000,
      208.8,
      29.0,
      3800,
      11920,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("men luxury genuine full grain calfskin leather H strap sandals slides brown"),
      aliUrl("men genuine calfskin leather hand stitched luxury flat slides sandals espresso"),
      "TRUE MOQ 1 — Fixed $29 single-piece price (No bulk required)",
      "Hermès Izmir Architectural Leather Chappal",
      "6-9 Working Days (Insured DDP Air)",
      "True to EU sizing · Hand-burnished stacked leather sole",
      "Sculptural men's luxury leather slides handcrafted from rich espresso full-grain calfskin with geometric cut-out architecture, fine tonal saddle stitching, and a stacked leather heel — equally commanding with shalwar kameez or tailored linen.",
      "100% Full-Grain Calfskin Upper & Lining · Stacked Leather Outsole",
      "True to EU sizing; wide anatomical calfskin band molds effortlessly.",
      "Wenzhou, Zhejiang, China",
      "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Espresso Calfskin", hex: "#43281B" },
        { name: "Obsidian Black", hex: "#161616" },
      ]),
      JSON.stringify(["EU 40", "EU 41", "EU 42", "EU 43", "EU 44"]),
      JSON.stringify(["/images/prod-men-chappal.jpg"]),
      JSON.stringify({ "EU 40": 10, "EU 41": 14, "EU 42": 18, "EU 43": 16, "EU 44": 10 }),
      5.0,
      19,
      "BENCH-MADE CHAPPAL",
      1,
    ],
    [
      "18k-gold-falcon-medallion-necklace",
      "PF-16",
      "18K PVD Gold Falcon Medallion Necklace",
      "men",
      "Fine Jewelry",
      15500,
      30000,
      122.4,
      17.0,
      2200,
      6960,
      "Shenzhen Shuibei MOQ-1 Jewelry Atelier",
      alibabaSingleUrl("men luxury 18k vacuum PVD gold architectural octagonal pendant box chain necklace"),
      aliUrl("men 18k PVD gold waterproof box chain octagonal medallion pendant necklace"),
      "TRUE MOQ 1 — Fixed $17 single-piece price (No bulk required)",
      "Tom Ford / Cartier Architectural Men's Medallion",
      "5-8 Working Days (Insured DDP Air)",
      "20\" (50 cm) & 22\" (55 cm) · Rigid Velvet Jewelry Box",
      "Substantial brushed 18K Vacuum PVD Gold octagonal medallion suspended from a precision-milled Venetian box chain. Waterproof, sweat-resistant, and weighted to rest cleanly inside an open-collar linen or silk shirt.",
      "Triple-Layer 18K Vacuum PVD Gold over 316L Titanium Steel",
      "50 cm sits cleanly at the collarbone; 55 cm offers a relaxed drop.",
      "Shenzhen, Guangdong, China",
      "Shenzhen Shuibei Vacuum PVD Fine Jewelry House (MOQ 1)",
      JSON.stringify([
        { name: "Brushed 18K Gold", hex: "#CFA64A" },
      ]),
      JSON.stringify(["50 cm", "55 cm"]),
      JSON.stringify(["/images/prod-gold-necklace.jpg"]),
      JSON.stringify({ "50 cm": 18, "55 cm": 16 }),
      5.0,
      14,
      "18K PVD GOLD",
      1,
    ],

    // ── OBJECTS, LEATHER, FINE JEWELRY & UNISEX ATELIER (8 PIECES: PF-17 .. PF-24) ──
    [
      "espresso-intrecciato-calfskin-weekender",
      "PF-17",
      "Espresso Intrecciato Calfskin Weekender",
      "unisex",
      "Leather Goods",
      48500,
      98000,
      489.6,
      68.0,
      5800,
      24840,
      "Guangzhou Baiyun MOQ-1 Leather Atelier",
      alibabaSingleUrl("luxury woven intrecciato genuine calfskin leather weekender duffel travel bag brown"),
      aliUrl("hand woven genuine calfskin leather weekender duffel travel bag espresso"),
      "TRUE MOQ 1 — Fixed $68 single-piece price (No bulk required)",
      "Bottega Veneta Intrecciato Travel Duffel",
      "6-9 Working Days (Insured DDP Air)",
      "Cabin Approved (48 × 30 × 20 cm) · Cotton Dustbag Included",
      "Heirloom cabin weekender hand-woven from supple full-grain espresso calfskin strips with rolled top handles, detachable padded shoulder strap, and brushed gunmetal hardware. Zero external logos — pure tactile prestige.",
      "100% Hand-Woven Full-Grain Calfskin · Suede-Touch Interior Lining",
      "Cabin-compliant private travel silhouette fits 3 days of wardrobe & 16\" laptop.",
      "Guangzhou, Guangdong, China",
      "Guangzhou Baiyun Master Leather Goods Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Espresso Woven", hex: "#3A261C" },
        { name: "Noir Woven", hex: "#151515" },
      ]),
      JSON.stringify(["OS"]),
      JSON.stringify(["/images/prod-woven-weekender.jpg"]),
      JSON.stringify({ OS: 12 }),
      5.0,
      17,
      "HAND-WOVEN LEATHER",
      1,
    ],
    [
      "monolith-calfskin-penny-loafers",
      "PF-18",
      "Monolith Full-Grain Calfskin Penny Loafers",
      "unisex",
      "Footwear",
      27500,
      54000,
      273.6,
      38.0,
      4550,
      15190,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("luxury full grain calfskin leather chunky monolith penny loafers black"),
      aliUrl("genuine full grain leather chunky sole minimalist penny loafers black"),
      "TRUE MOQ 1 — Fixed $38 single-piece price (No bulk required)",
      "Prada Monolith / Saint Laurent Calfskin Loafer",
      "6-9 Working Days (Insured DDP Air)",
      "True to EU sizing · Hand-burnished box calfskin",
      "Sculptural penny loafers constructed from full-grain matte black box calfskin set on a lightweight commando lug sole with breathable calf-leather footbed. Engineered to anchor wide tailored trousers with quiet authority.",
      "100% Full-Grain Box Calfskin · Cushioned Calf Leather Insole",
      "True to EU sizing; generous anatomical toe box.",
      "Wenzhou, Zhejiang, China",
      "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Obsidian Calfskin", hex: "#141414" },
      ]),
      JSON.stringify(["EU 40", "EU 41", "EU 42", "EU 43", "EU 44"]),
      JSON.stringify(["/images/prod-penny-loafers.jpg"]),
      JSON.stringify({ "EU 40": 10, "EU 41": 12, "EU 42": 16, "EU 43": 14, "EU 44": 10 }),
      4.9,
      15,
      "FULL-GRAIN CALFSKIN",
      0,
    ],
    [
      "oatmeal-cashmere-wool-atelier-cap",
      "PF-19",
      "Oatmeal Brushed Cashmere-Wool Atelier Cap",
      "unisex",
      "Cashmere Cap",
      13500,
      26000,
      115.2,
      16.0,
      2300,
      6780,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("luxury brushed cashmere wool plain logo free 6 panel baseball cap oatmeal"),
      aliUrl("luxury brushed cashmere wool minimalist logo free baseball cap beige oatmeal"),
      "TRUE MOQ 1 — Fixed $16 single-piece price (No bulk required)",
      "Loro Piana Storm-System Cashmere Baseball Cap",
      "6-9 Working Days (Insured DDP Air)",
      "Adjustable 55–61 cm · Brushed Palladium Buckle",
      "Completely logo-free six-panel baseball cap tailored in plush brushed oatmeal cashmere-wool blend with tonal silk-touch lining and matte palladium back clasp. The definitive discreet headwear staple.",
      "Brushed Cashmere-Wool Blend · Breathable Silk-Touch Sweatband",
      "Tailored low-profile European crown fits all head sizes cleanly.",
      "Tongxiang, Zhejiang, China",
      "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
      JSON.stringify([
        { name: "Oatmeal Cashmere", hex: "#D9D0C1" },
        { name: "Charcoal Wool", hex: "#2E3033" },
      ]),
      JSON.stringify(["OS"]),
      JSON.stringify(["/images/prod-cashmere-cap.jpg"]),
      JSON.stringify({ OS: 24 }),
      5.0,
      16,
      "CASHMERE CAP",
      1,
    ],
    [
      "sterling-black-onyx-pendant-chain",
      "PF-20",
      "925 Sterling & Black Onyx Pendant Chain",
      "unisex",
      "Fine Jewelry",
      18500,
      36000,
      158.4,
      22.0,
      2250,
      8410,
      "Shenzhen Shuibei MOQ-1 Jewelry Atelier",
      alibabaSingleUrl("925 sterling silver natural black onyx rectangular pendant box chain necklace luxury"),
      aliUrl("925 sterling silver black onyx rectangular pendant box chain minimalist necklace"),
      "TRUE MOQ 1 — Fixed $22 single-piece price (No bulk required)",
      "Cartier / Bottega Architectural Onyx & Silver",
      "5-8 Working Days (Insured DDP Air)",
      "Solid 925 Sterling Silver · Hand-Cut Natural Black Onyx",
      "Architectural bezel-set natural jet-black onyx stone suspended on a solid rhodium-finished 925 sterling silver Venetian box chain. Sharp geometric minimalism crafted for collectors who reject flashy logos.",
      "Solid 925 Sterling Silver (Rhodium Plated) · Natural Faceted Black Onyx",
      "50 cm & 55 cm versatile unisex lengths; arrives in rigid velvet box.",
      "Shenzhen, Guangdong, China",
      "Shenzhen Shuibei Fine Silver & Gemstone Studio (MOQ 1)",
      JSON.stringify([
        { name: "Sterling & Onyx", hex: "#1C1C1E" },
      ]),
      JSON.stringify(["50 cm", "55 cm"]),
      JSON.stringify(["/images/prod-onyx-necklace.jpg"]),
      JSON.stringify({ "50 cm": 16, "55 cm": 14 }),
      5.0,
      13,
      "925 STERLING & ONYX",
      0,
    ],
    [
      "obsidian-calfskin-architectural-tote",
      "PF-21",
      "Obsidian Pebbled Calfskin Architectural Tote",
      "unisex",
      "Leather Goods",
      34500,
      68000,
      331.2,
      46.0,
      5200,
      18080,
      "Guangzhou Baiyun MOQ-1 Leather Atelier",
      alibabaSingleUrl("luxury genuine pebbled calfskin leather vertical structured minimalist tote bag black"),
      aliUrl("genuine pebbled calfskin leather minimalist vertical structured tote bag black"),
      "TRUE MOQ 1 — Fixed $46 single-piece price (No bulk required)",
      "The Row / Saint Laurent Vertical Architectural Tote",
      "6-9 Working Days (Insured DDP Air)",
      "Fits 14\" MacBook & Daily Portfolio · Detachable Strap",
      "Vertical architectural tote crafted from supple drum-dyed pebbled full-grain calfskin with concealed magnetic top closure, hand-painted edges, and brushed matte hardware.",
      "100% Full-Grain Pebbled Calfskin · Microsuede Interior",
      "Structured self-standing silhouette with top handles and crossbody strap.",
      "Guangzhou, Guangdong, China",
      "Guangzhou Baiyun Master Leather Goods Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Obsidian Pebbled", hex: "#171717" },
      ]),
      JSON.stringify(["OS"]),
      JSON.stringify(["/images/prod-minimal-tote.jpg"]),
      JSON.stringify({ OS: 15 }),
      4.9,
      14,
      "PEBBLED CALFSKIN",
      0,
    ],
    [
      "obsidian-450gsm-atelier-hoodie",
      "PF-22",
      "Washed Onyx 450GSM Heavy-Loopback Hoodie",
      "unisex",
      "Hoodie",
      19500,
      36000,
      187.2,
      26.0,
      3600,
      10880,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("luxury 450gsm heavyweight enzyme washed boxy hoodie no drawstring"),
      aliUrl("luxury 450gsm heavyweight charcoal washed boxy hoodie minimalist"),
      "TRUE MOQ 1 — Fixed $26 single-piece price (No bulk required)",
      "Fear of God / Prada Heavyweight Travel Loungewear",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'8" (173 cm) · wearing Size M (Relaxed Unisex)',
      "Ultra-dense 450gsm double-loopback organic cotton hoodie enzyme-washed to a deep onyx charcoal patina, with a self-standing double-lined hood and zero drawstrings. Tailored for first-class transit and effortless weekends.",
      "450gsm Combed Loopback Organic Cotton · Zero-Drawstring Hood",
      "Architectural boxy fit with dropped shoulders.",
      "Hangzhou, Zhejiang, China",
      "Hangzhou Heavyweight Luxury Jersey House (MOQ 1)",
      JSON.stringify([
        { name: "Washed Onyx", hex: "#2A2B2E" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-boxy-hoodie.jpg"]),
      JSON.stringify({ S: 14, M: 18, L: 18, XL: 12 }),
      4.9,
      12,
      "450GSM HEAVYWEIGHT",
      0,
    ],
    [
      "espresso-wide-wale-corduroy-overshirt",
      "PF-23",
      "Espresso Wide-Wale Corduroy Overshirt",
      "unisex",
      "Shacket",
      22500,
      42000,
      223.2,
      31.0,
      4000,
      12680,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("luxury 8 wale heavy cotton corduroy overshirt jacket espresso brown"),
      aliUrl("heavyweight 8 wale espresso brown cotton corduroy overshirt luxury"),
      "TRUE MOQ 1 — Fixed $31 single-piece price (No bulk required)",
      "Brunello Cucinelli / Zegna Heavy Corduroy Overshirt",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 6\'1" (185 cm) · wearing Size L',
      "Plush 8-wale heavyweight cotton corduroy overshirt dyed in rich espresso with horn-effect buttons, architectural flap chest pockets, and clean straight hem for effortless winter layering.",
      "430gsm 8-Wale Heavy Combed Cotton Corduroy · Horn Buttons",
      "Structured overshirt fit designed to layer smoothly over fine knits.",
      "Guangzhou, Guangdong, China",
      "Guangzhou Sartorial Outerwear Atelier (MOQ 1)",
      JSON.stringify([
        { name: "Deep Espresso", hex: "#3A2820" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-corduroy-shacket.jpg"]),
      JSON.stringify({ S: 12, M: 16, L: 16, XL: 10 }),
      4.9,
      11,
      "8-WALE CORDUROY",
      0,
    ],
    [
      "ecru-fisherman-merino-knit",
      "PF-24",
      "Ecru Fisherman-Rib Merino-Cotton Knit",
      "unisex",
      "Knitwear",
      21500,
      40000,
      208.8,
      29.0,
      4000,
      12120,
      "Alibaba Ready-to-Ship (MOQ 1) + Private QC Agent",
      alibabaSingleUrl("luxury chunky fisherman rib merino cotton knit sweater ecru cream"),
      aliUrl("chunky fisherman rib heavy merino cotton sweater luxury cream ecru"),
      "TRUE MOQ 1 — Fixed $29 single-piece price (No bulk required)",
      "The Row / Loro Piana Fisherman-Rib Knit",
      "6-9 Working Days (Insured DDP Air)",
      'Model is 5\'8" (173 cm) · wearing Size S',
      "Deeply textured 5-gauge fisherman-rib crewneck spun from breathable Australian merino wool and organic long-staple cotton. Rich loft, timeless ecru warmth, and sculpted ribbed collar.",
      "5-Gauge Merino Wool & Long-Staple Organic Cotton · 640g Weight",
      "Relaxed architectural unisex fit.",
      "Tongxiang, Zhejiang, China",
      "Ordos & Tongxiang Fine Knit House (MOQ 1)",
      JSON.stringify([
        { name: "Natural Ecru", hex: "#EAE3D5" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-knit-sweater.jpg"]),
      JSON.stringify({ S: 14, M: 18, L: 16, XL: 10 }),
      4.9,
      10,
      "5-GAUGE MERINO",
      0,
    ],
  ];

  for (const p of seedProducts) {
    insertProduct.run(...p);
  }

  // Seed Verified Private Client Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, customer_name, city, rating, verified_size, comment)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const seedReviews: [number, string, string, number, string, string][] = [
    [1, "Mahira Mansoor", "Lahore", 5, "S", "Received my QC photos on WhatsApp before it even left the atelier. The double-faced wool-cashmere drape rivals coats I picked up in Milan."],
    [2, "Natasha Lakhani", "Karachi", 5, "S", "Impeccable shoulder structure and matte presentation box. Easily the cleanest tailored blazer available in Pakistan."],
    [7, "Zoya Tareen", "Islamabad", 5, "EU 38", "Wore the cognac calfskin slides straight out of the box in F-6 — buttery leather, zero break-in, whisper-quiet luxury."],
    [8, "Sana Aftab", "Karachi", 5, "45 cm", "Zero tarnish even in Clifton humidity. The 18K PVD herringbone reflects light like solid liquid gold."],
    [9, "Shahzeb Tiwana", "Lahore", 5, "L", "680gsm double-faced wool sits like bespoke Savile Row tailoring. Arrived in DHA Phase 6 in 7 days flat."],
    [10, "Bilal Jahangir", "Islamabad", 5, "L", "The camel suede blouson texture and brushed palladium zipper feel genuinely five-star. Already ordering the suede loafers."],
    [11, "Hamza Effendi", "Karachi", 5, "L", "That woven Paragon Falcon collar tag and vertical-weave linen-silk finish is next level. Breathable and razor sharp."],
    [14, "Sikandar Hayat", "Lahore", 5, "EU 42", "Unlined water-repellent suede loafers feel weightless — identical comfort to my Italian travel loafers."],
    [15, "Omar Khawaja", "Karachi", 5, "EU 43", "Finally a real hand-stitched full-grain calfskin chappal in Pakistan. Wore it with crisp ivory shalwar kameez and everyone asked the house."],
    [16, "Daniyal Qureshi", "Islamabad", 5, "50 cm", "Heavy, subtle brushed 18K medallion that never looks loud. Velvet box presentation felt truly private-client."],
    [17, "Ahsan Dawood", "Karachi", 5, "OS", "Took the Espresso Intrecciato Weekender on a Dubai weekend trip — the hand-woven full-grain leather turns heads in business lounges."],
    [19, "Zainab Hashwani", "Karachi", 5, "OS", "No loud logo, just brushed oatmeal cashmere-wool perfection. Fits effortlessly."],
  ];

  for (const r of seedReviews) {
    insertReview.run(...r);
  }

  // Seed Sample Private Client Orders (High-Ticket Elite Margin Showcase)
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, customer_name, phone, email, city, address,
      payment_method, payment_reference, subtotal_pkr, discount_code,
      discount_pkr, shipping_pkr, total_pkr, supplier_cost_pkr, net_profit_pkr,
      courier, china_order_id, tracking_code, status, items_json, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedOrders = [
    [
      "PF-2026-2001",
      "Shahzeb Tiwana",
      "0300-8421190",
      "shahzeb.tiwana@private.pk",
      "Lahore",
      "House 19-A, Street 4, DHA Phase 6, Lahore 54792",
      "bank_transfer",
      "IBFT-MEZN-884210",
      44500,
      null,
      0,
      0,
      44500,
      22530,
      21970,
      "DHL / SkyNet White-Glove Air",
      "MOQ1-TX-90214",
      "DHL-PK-88410294",
      "delivered",
      JSON.stringify([
        {
          productId: 9,
          sku: "PF-09",
          slug: "slate-double-faced-wool-overcoat",
          name: "Slate Double-Faced Wool-Cashmere Overcoat",
          image: "/images/prod-men-overcoat.jpg",
          size: "L",
          color: "Charcoal Slate",
          qty: 1,
          unitPricePkr: 44500,
          landedCostPkr: 22530,
          sourceUrl: alibabaSingleUrl("men luxury double faced wool cashmere tailored long overcoat charcoal"),
          dropshipSearchUrl: aliUrl("men luxury double faced wool cashmere tailored single breasted overcoat charcoal"),
          supplierName: "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
        },
      ] satisfies OrderItem[]),
      "Pre-dispatch QC photos approved on WhatsApp",
      "2026-12-09 14:20:00",
    ],
    [
      "PF-2026-2002",
      "Mahira Mansoor",
      "0321-4490812",
      "mahira.m@gmail.com",
      "Karachi",
      "Villa 7, Khayaban-e-Hilal, DHA Phase 6, Karachi 75500",
      "bank_transfer",
      "IBFT-HBL-771204",
      62000,
      null,
      0,
      0,
      62000,
      32750,
      29250,
      "DHL / SkyNet White-Glove Air",
      "MOQ1-WZ-44109",
      "SKN-PK-5519204",
      "shipped_china",
      JSON.stringify([
        {
          productId: 1,
          sku: "PF-01",
          slug: "ivory-double-faced-wool-trench",
          name: "Ivory Double-Faced Wool-Cashmere Trench Coat",
          image: "/images/prod-women-trench.jpg",
          size: "S",
          color: "Warm Ivory",
          qty: 1,
          unitPricePkr: 42500,
          landedCostPkr: 21590,
          sourceUrl: alibabaSingleUrl("women double faced wool cashmere belted long trench coat ivory"),
          dropshipSearchUrl: aliUrl("double faced wool cashmere belted long trench coat luxury ivory"),
          supplierName: "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
        },
        {
          productId: 7,
          sku: "PF-07",
          slug: "cognac-calfskin-resort-slides",
          name: "Cognac Full-Grain Calfskin Atelier Slides",
          image: "/images/prod-women-chappal.jpg",
          size: "EU 38",
          color: "Warm Cognac",
          qty: 1,
          unitPricePkr: 19500,
          landedCostPkr: 11160,
          sourceUrl: alibabaSingleUrl("women genuine full grain calfskin leather luxury resort flat slides cognac"),
          dropshipSearchUrl: aliUrl("women genuine calfskin leather hand stitched flat resort slides sandals cognac"),
          supplierName: "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
        },
      ] satisfies OrderItem[]),
      "Gift-wrapped rigid presentation boxes requested",
      "2026-12-10 18:10:00",
    ],
    [
      "PF-2026-2003",
      "Ahsan Dawood",
      "0300-2198840",
      "ahsan.dawood@private.pk",
      "Islamabad",
      "House 11, Street 8, Sector F-6/3, Islamabad 44000",
      "bank_transfer",
      "IBFT-SCB-610293",
      75000,
      null,
      0,
      0,
      75000,
      39370,
      35630,
      "DHL / Aramex Priority Air",
      "MOQ1-GZ-77821",
      null,
      "ordered_china",
      JSON.stringify([
        {
          productId: 17,
          sku: "PF-17",
          slug: "espresso-intrecciato-calfskin-weekender",
          name: "Espresso Intrecciato Calfskin Weekender",
          image: "/images/prod-woven-weekender.jpg",
          size: "OS",
          color: "Espresso Woven",
          qty: 1,
          unitPricePkr: 48500,
          landedCostPkr: 24840,
          sourceUrl: alibabaSingleUrl("luxury woven intrecciato genuine calfskin leather weekender duffel travel bag brown"),
          dropshipSearchUrl: aliUrl("hand woven genuine calfskin leather weekender duffel travel bag espresso"),
          supplierName: "Guangzhou Baiyun Master Leather Goods Atelier (MOQ 1)",
        },
        {
          productId: 14,
          sku: "PF-14",
          slug: "sand-suede-walk-loafers",
          name: "Sand-Taupe Water-Repellent Suede Loafers",
          image: "/images/prod-suede-loafers.jpg",
          size: "EU 42",
          color: "Sand Taupe",
          qty: 1,
          unitPricePkr: 26500,
          landedCostPkr: 14530,
          sourceUrl: alibabaSingleUrl("men luxury genuine suede slip on summer walk loafers white rubber sole"),
          dropshipSearchUrl: aliUrl("men luxury water repellent suede slip on loafers white sole sand taupe"),
          supplierName: "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
        },
      ] satisfies OrderItem[]),
      "Private client — send pre-dispatch QC video",
      "2026-12-11 11:45:00",
    ],
    [
      "PF-2026-2004",
      "Omar Khawaja",
      "0301-8223109",
      "omar.k@gmail.com",
      "Karachi",
      "Apt 902, Emaar Coral Towers, DHA Phase 8, Karachi 75500",
      "cod",
      null,
      37000,
      null,
      0,
      0,
      37000,
      18880,
      18120,
      "DHL / SkyNet White-Glove Air",
      null,
      null,
      "confirmed",
      JSON.stringify([
        {
          productId: 15,
          sku: "PF-15",
          slug: "espresso-calfskin-atelier-slides",
          name: "Espresso Hand-Stitched Calfskin Slides",
          image: "/images/prod-men-chappal.jpg",
          size: "EU 43",
          color: "Espresso Calfskin",
          qty: 1,
          unitPricePkr: 21500,
          landedCostPkr: 11920,
          sourceUrl: alibabaSingleUrl("men luxury genuine full grain calfskin leather H strap sandals slides brown"),
          dropshipSearchUrl: aliUrl("men genuine calfskin leather hand stitched luxury flat slides sandals espresso"),
          supplierName: "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
        },
        {
          productId: 16,
          sku: "PF-16",
          slug: "18k-gold-falcon-medallion-necklace",
          name: "18K PVD Gold Falcon Medallion Necklace",
          image: "/images/prod-gold-necklace.jpg",
          size: "50 cm",
          color: "Brushed 18K Gold",
          qty: 1,
          unitPricePkr: 15500,
          landedCostPkr: 6960,
          sourceUrl: alibabaSingleUrl("men luxury 18k vacuum PVD gold architectural octagonal pendant box chain necklace"),
          dropshipSearchUrl: aliUrl("men 18k PVD gold waterproof box chain octagonal medallion pendant necklace"),
          supplierName: "Shenzhen Shuibei Vacuum PVD Fine Jewelry House (MOQ 1)",
        },
      ] satisfies OrderItem[]),
      "Ready for 1-piece MOQ-1 dispatch from China agent",
      "2026-12-12 09:30:00",
    ],
  ];

  for (const o of seedOrders) {
    insertOrder.run(...o);
  }

  // Seed Verified MOQ-1 Luxury China Ateliers (ZERO Bulk MOQ Trap!)
  const insertSupplier = db.prepare(`
    INSERT INTO suppliers (
      name, city, specialty, platform, moq_pcs, unit_cost_cny_min,
      unit_cost_cny_max, lead_time_days, sample_status, contact_handle, rating, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedSuppliers = [
    [
      "Tongxiang Atelier Cashmere & Wool House",
      "Tongxiang, Zhejiang",
      "Double-Faced Wool-Cashmere Coats, Tailored Blazers & Cashmere Caps (TRUE MOQ 1)",
      "Alibaba",
      1,
      115,
      440,
      7,
      "approved",
      "Alibaba Trade Assurance Ready-to-Ship (MOQ 1 pc)",
      5.0,
      "Fixed single-unit ready-stock pricing; private QC photo before dispatch.",
    ],
    [
      "Wenzhou Bench-Made Calfskin Footwear Atelier",
      "Wenzhou, Zhejiang",
      "Water-Repellent Suede Loafers, Calfskin Penny Loafers & Hand-Stitched Slides (TRUE MOQ 1)",
      "Alibaba",
      1,
      194,
      275,
      7,
      "approved",
      "Alibaba Ready-to-Ship + Guangzhou Consolidation Agent",
      5.0,
      "Genuine full-grain calfskin & water-repellent suede; 1-pair custom box dispatch.",
    ],
    [
      "Shenzhen Shuibei Vacuum PVD Fine Jewelry House",
      "Shenzhen, Guangdong",
      "18K Vacuum PVD Gold Chains, Medallions & 925 Sterling Black Onyx (TRUE MOQ 1)",
      "Alibaba",
      1,
      108,
      160,
      6,
      "approved",
      "Shenzhen Shuibei Ready-Stock (MOQ 1 pc)",
      5.0,
      "Waterproof 3-layer 18K PVD gold & solid 925 sterling; ultra-light air freight.",
    ],
    [
      "Guangzhou Baiyun Master Leather Goods Atelier",
      "Guangzhou, Guangdong",
      "Hand-Woven Intrecciato Calfskin Weekenders, Pebbled Totes & Suede Bombers (TRUE MOQ 1)",
      "CJdropshipping",
      1,
      280,
      490,
      8,
      "sample_ordered",
      "Guangzhou Private Sourcing Agent (WeChat / WhatsApp QC)",
      4.9,
      "Inserts Paragon Falcon woven tags & authenticity cards per single order.",
    ],
    [
      "Suzhou & Hangzhou Fine Silk & Shirting Atelier",
      "Hangzhou / Suzhou",
      "Mulberry Silk-Crepe Dresses, Linen-Silk Camp Shirts & Merino Knitwear (TRUE MOQ 1)",
      "Alibaba",
      1,
      150,
      240,
      7,
      "approved",
      "Alibaba Trade Assurance MOQ-1 Ready Stock",
      4.9,
      "Fixed single-unit price identical for 1 pc or 20 pcs; 6-9 day DDP Air to Pakistan.",
    ],
  ];

  for (const s of seedSuppliers) {
    insertSupplier.run(...s);
  }

  // Seed AI Luxury Maison Roadmap
  const insertTask = db.prepare(`
    INSERT INTO roadmap_tasks (
      phase, week_label, title, description, category, status, due_day, owner_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedTasks = [
    ["Phase 1", "Week 1", "Elevate Paragon Falcon to Pakistan's First AI-Regulated Luxury Maison", "Position exclusively for DHA/Clifton Karachi, Gulberg/DHA Lahore & F-6/E-7 Islamabad ultra-luxury clientele.", "Branding", "done", 3, "Zero budget/discount language; pure quiet luxury."],
    ["Phase 1", "Week 1", "Lock 24-Piece True MOQ-1 Luxury Catalog (Cloth, Shoes, Chappal, Necklaces, Caps, Bags)", "Every SKU priced at genuine 1-piece ready-to-ship China cost with Rs 6,700–Rs 23,600 net profit per order.", "Sourcing", "done", 7, "Zero bulk MOQ traps."],
    ["Phase 1", "Week 1–2", "Onboard Dedicated Guangzhou Private Luxury Sourcing & QC Agent", "Single China agent buys MOQ-1 items across Tongxiang/Wenzhou/Shenzhen, shoots macro QC photos, packs rigid Paragon Falcon box, ships DDP Air.", "Fulfillment", "in_progress", 12, "Critical for multi-category white-glove experience."],
    ["Phase 2", "Week 2–3", "Order 4 Signature Hero Samples & Film Luxury Editorial Reels", "Order Suede Loafers, Calfskin Slides, 18K Gold Necklace & Ivory Trench to film unboxing & texture Reels.", "Quality", "pending", 20, "High-ticket visual proof for elite buyers."],
    ["Phase 3", "Month 1", "Launch Ultra-Targeted Luxury Meta Ads (DHA / Clifton / Gulberg / F-6 Only)", "Target iPhone 15/16 Pro owners, luxury travel & watch enthusiasts in KHI/LHE/ISB elite sectors with editorial video ads.", "Marketing", "pending", 35, "Rs 12,000+ avg net profit covers high-end CAC effortlessly."],
    ["Phase 4", "Month 2–3", "Launch Private Client WhatsApp Salon & AI Styling Assistant", "Deliver pre-dispatch QC photos automatically on WhatsApp and unlock repeat Rs 50,000+ multi-item orders.", "Scale", "pending", 75, "Target Rs 15 Lakh+ monthly net profit at just 3–4 orders/day."],
  ];

  for (const t of seedTasks) {
    insertTask.run(...t);
  }

  // Seed Budget Items
  const insertBudget = db.prepare(`
    INSERT INTO budget_items (category, item_name, planned_pkr, lean_pkr, actual_pkr, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seedBudget = [
    ["Inventory", "Upfront Warehouse Stock (ZERO — True MOQ-1 Hybrid Model)", 0, 0, 0, "paid", "Every single piece is sourced 1-by-1 AFTER client payment/confirmation."],
    ["Packaging", "Matte-Black Rigid Magnetic Boxes, Falcon Woven Labels & Velvet Pouches", 35000, 18000, 0, "planned", "Stocked with Guangzhou QC agent so every single order ships like Hermès/Prada."],
    ["Samples", "4 Hero Luxury Samples (Suede Loafers, Calfskin Slides, 18K Necklace, Trench)", 48000, 26000, 0, "planned", "Used for Reels, touch-feel QC, and private client trunk previews."],
    ["Tech", "Custom Domain (paragonfalcon.com / .pk) + AI Maison Platform", 8500, 4500, 4500, "paid", "Live on Vercel with zero monthly Shopify commission fees."],
    ["Marketing", "Elite Sector Meta/Instagram Editorial Campaigns (DHA/Clifton/Gulberg/F-6)", 75000, 35000, 0, "planned", "3–4 orders recover entire monthly ad spend."],
  ];

  for (const b of seedBudget) {
    insertBudget.run(...b);
  }

  // Seed Private Client Privilege Codes
  const insertDiscount = db.prepare(`
    INSERT INTO discount_codes (code, type, value, min_order_pkr, student_only, active, uses_count, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedDiscounts = [
    ["PRIVEE10", "percent", 10, 25000, 0, 1, 6, "Private Client 10% courtesy privilege on reservations above Rs 25,000"],
    ["FALCON10", "percent", 10, 15000, 0, 1, 11, "Welcome private client 10% privilege"],
  ];

  for (const d of seedDiscounts) {
    insertDiscount.run(...d);
  }

  // Seed MOQ-1 Landed Cost Scenarios
  const insertScenario = db.prepare(`
    INSERT INTO landed_cost_scenarios (
      name, product_name, qty, unit_price_cny, exchange_rate, shipping_mode,
      freight_pkr, customs_pct, packaging_pkr, selling_price_pkr, lama_price_pkr
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedScenarios = [
    ["MOQ-1 Hero — Intrecciato Calfskin Weekender ($68)", "Espresso Intrecciato Calfskin Weekender", 1, 489.6, 39.0, "air", 4800, 24, 1000, 48500, 98000],
    ["MOQ-1 Hero — Double-Faced Wool Overcoat ($61)", "Slate Double-Faced Wool-Cashmere Overcoat", 1, 439.2, 39.0, "air", 4600, 24, 850, 44500, 82000],
    ["MOQ-1 Hero — Suede Walk Loafers ($36)", "Sand-Taupe Water-Repellent Suede Loafers", 1, 259.2, 39.0, "air", 3800, 25, 650, 26500, 52000],
    ["MOQ-1 Hero — 18K PVD Gold Necklace ($17)", "18K PVD Gold Falcon Medallion Necklace", 1, 122.4, 39.0, "air", 1650, 20, 550, 15500, 30000],
  ];

  for (const sc of seedScenarios) {
    insertScenario.run(...sc);
  }
}

// ── Row Mappers ─────────────────────────────────────────────────────────────

export function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    sku: String(row.sku),
    name: String(row.name),
    category: String(row.category) as Product["category"],
    item_type: String(row.item_type) as Product["item_type"],
    price_pkr: Number(row.price_pkr),
    lama_benchmark_pkr: Number(row.lama_benchmark_pkr),
    unit_cost_cny: Number(row.unit_cost_cny),
    unit_cost_usd: Number(row.unit_cost_usd || 0),
    china_shipping_pkr: Number(row.china_shipping_pkr || 3500),
    landed_cost_pkr: Number(row.landed_cost_pkr),
    source_platform: String(row.source_platform || "China MOQ-1 Atelier"),
    source_url: String(row.source_url || ""),
    dropship_search_url: String(row.dropship_search_url || ""),
    moq_note: String(row.moq_note || "TRUE MOQ 1 — Fixed Single-Piece Price"),
    lama_style_match: String(row.lama_style_match || ""),
    delivery_window: String(row.delivery_window || "6-9 Working Days (Insured Air)"),
    model_info: String(row.model_info || 'Model is 6\'1" (185 cm) · wearing Size L'),
    description: String(row.description),
    fabric_spec: String(row.fabric_spec),
    fit_notes: String(row.fit_notes),
    origin_city: String(row.origin_city),
    supplier_name: String(row.supplier_name),
    colors: JSON.parse(String(row.colors_json)),
    sizes: JSON.parse(String(row.sizes_json)),
    images: JSON.parse(String(row.images_json)),
    stock: JSON.parse(String(row.stock_json)),
    rating: Number(row.rating),
    review_count: Number(row.review_count),
    badge: row.badge ? String(row.badge) : null,
    featured: Boolean(row.featured),
    created_at: String(row.created_at),
  };
}

export function mapOrderRow(row: Record<string, unknown>): Order {
  return {
    id: Number(row.id),
    order_number: String(row.order_number),
    customer_name: String(row.customer_name),
    phone: String(row.phone),
    email: String(row.email || ""),
    city: String(row.city),
    address: String(row.address),
    payment_method: String(row.payment_method) as Order["payment_method"],
    payment_reference: row.payment_reference ? String(row.payment_reference) : null,
    subtotal_pkr: Number(row.subtotal_pkr),
    discount_code: row.discount_code ? String(row.discount_code) : null,
    discount_pkr: Number(row.discount_pkr),
    shipping_pkr: Number(row.shipping_pkr),
    total_pkr: Number(row.total_pkr),
    supplier_cost_pkr: Number(row.supplier_cost_pkr || 0),
    net_profit_pkr: Number(row.net_profit_pkr || 0),
    courier: String(row.courier),
    china_order_id: row.china_order_id ? String(row.china_order_id) : null,
    tracking_code: row.tracking_code ? String(row.tracking_code) : null,
    status: String(row.status) as Order["status"],
    items: JSON.parse(String(row.items_json)),
    notes: row.notes ? String(row.notes) : null,
    created_at: String(row.created_at),
  };
}

export function mapReviewRow(row: Record<string, unknown>): Review {
  return {
    id: Number(row.id),
    product_id: Number(row.product_id),
    customer_name: String(row.customer_name),
    city: String(row.city),
    rating: Number(row.rating),
    verified_size: String(row.verified_size),
    comment: String(row.comment),
    created_at: String(row.created_at),
  };
}

export function mapSupplierRow(row: Record<string, unknown>): Supplier {
  return {
    id: Number(row.id),
    name: String(row.name),
    city: String(row.city),
    specialty: String(row.specialty),
    platform: String(row.platform) as Supplier["platform"],
    moq_pcs: Number(row.moq_pcs),
    unit_cost_cny_min: Number(row.unit_cost_cny_min),
    unit_cost_cny_max: Number(row.unit_cost_cny_max),
    lead_time_days: Number(row.lead_time_days),
    sample_status: String(row.sample_status) as Supplier["sample_status"],
    contact_handle: String(row.contact_handle),
    rating: Number(row.rating),
    notes: String(row.notes || ""),
  };
}

export function mapTaskRow(row: Record<string, unknown>): RoadmapTask {
  return {
    id: Number(row.id),
    phase: String(row.phase),
    week_label: String(row.week_label),
    title: String(row.title),
    description: String(row.description),
    category: String(row.category),
    status: String(row.status) as RoadmapTask["status"],
    due_day: Number(row.due_day),
    owner_note: row.owner_note ? String(row.owner_note) : null,
  };
}

export function mapBudgetRow(row: Record<string, unknown>): BudgetItem {
  return {
    id: Number(row.id),
    category: String(row.category),
    item_name: String(row.item_name),
    planned_pkr: Number(row.planned_pkr),
    lean_pkr: Number(row.lean_pkr),
    actual_pkr: Number(row.actual_pkr),
    status: String(row.status) as BudgetItem["status"],
    notes: String(row.notes || ""),
  };
}

export function mapDiscountRow(row: Record<string, unknown>): DiscountCode {
  return {
    code: String(row.code),
    type: String(row.type) as DiscountCode["type"],
    value: Number(row.value),
    min_order_pkr: Number(row.min_order_pkr),
    student_only: Boolean(row.student_only),
    active: Boolean(row.active),
    uses_count: Number(row.uses_count),
    description: String(row.description),
  };
}

export function mapScenarioRow(row: Record<string, unknown>): LandedCostScenario {
  return {
    id: Number(row.id),
    name: String(row.name),
    product_name: String(row.product_name),
    qty: Number(row.qty),
    unit_price_cny: Number(row.unit_price_cny),
    exchange_rate: Number(row.exchange_rate),
    shipping_mode: String(row.shipping_mode) as LandedCostScenario["shipping_mode"],
    freight_pkr: Number(row.freight_pkr),
    customs_pct: Number(row.customs_pct),
    packaging_pkr: Number(row.packaging_pkr),
    selling_price_pkr: Number(row.selling_price_pkr),
    lama_price_pkr: Number(row.lama_price_pkr),
    created_at: String(row.created_at),
  };
}

// ── Query Helpers ───────────────────────────────────────────────────────────

export function getAllProducts(): Product[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM products ORDER BY featured DESC, id ASC")
    .all()
    .map(mapProductRow);
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM products WHERE slug = ?").get(slug);
  return row ? mapProductRow(row) : null;
}

export function getReviewsForProduct(productId: number): Review[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC")
    .all(productId)
    .map(mapReviewRow);
}

export function getAllOrders(): Order[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC, id DESC")
    .all()
    .map(mapOrderRow);
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)")
    .get(orderNumber.trim());
  return row ? mapOrderRow(row) : null;
}

export function getOrdersByPhone(phone: string): Order[] {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (!digits) return [];
  return getAllOrders().filter(
    (o) => o.phone.replace(/\D/g, "").slice(-10) === digits
  );
}

export function getAllSuppliers(): Supplier[] {
  const db = getDb();
  return db.prepare("SELECT * FROM suppliers ORDER BY id ASC").all().map(mapSupplierRow);
}

export function getAllRoadmapTasks(): RoadmapTask[] {
  const db = getDb();
  return db.prepare("SELECT * FROM roadmap_tasks ORDER BY due_day ASC, id ASC").all().map(mapTaskRow);
}

export function getAllBudgetItems(): BudgetItem[] {
  const db = getDb();
  return db.prepare("SELECT * FROM budget_items ORDER BY id ASC").all().map(mapBudgetRow);
}

export function getAllScenarios(): LandedCostScenario[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM landed_cost_scenarios ORDER BY id DESC")
    .all()
    .map(mapScenarioRow);
}

export function getDiscountByCode(code: string): DiscountCode | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM discount_codes WHERE UPPER(code) = UPPER(?) AND active = 1")
    .get(code.trim());
  return row ? mapDiscountRow(row) : null;
}
