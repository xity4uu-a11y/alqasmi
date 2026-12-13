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
      china_shipping_pkr INTEGER NOT NULL DEFAULT 350,
      landed_cost_pkr INTEGER NOT NULL,
      source_platform TEXT NOT NULL DEFAULT 'Alibaba / 1688 Private-Label Bulk OEM',
      source_url TEXT NOT NULL DEFAULT '',
      dropship_search_url TEXT NOT NULL DEFAULT '',
      moq_note TEXT NOT NULL DEFAULT 'Bulk Private-Label Batch (100-200 pcs) · Custom Paragon Falcon Tag',
      lama_style_match TEXT NOT NULL DEFAULT '',
      delivery_window TEXT NOT NULL DEFAULT '2-4 Working Days (Local Pakistan Stock)',
      model_info TEXT NOT NULL DEFAULT 'Model is 6''0" (183 cm) · wearing Size L',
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

function alibabaBulkUrl(q: string): string {
  return `https://www.alibaba.com/trade/search?SearchText=${encodeURIComponent(q)}`;
}

function s1688Url(q: string): string {
  return `https://www.1688.com/?q=${encodeURIComponent(q)}`;
}

function seedDatabaseIfEmpty(db: SQLiteDatabase) {
  // Auto-upgrade if older luxury catalog is still present
  const hasHighStreetHero = db
    .prepare("SELECT id FROM products WHERE slug = 'heavyweight-boxy-tee-ivory'")
    .get();
  if (hasHighStreetHero) return;

  db.exec(`
    DELETE FROM reviews;
    DELETE FROM orders;
    DELETE FROM products;
    DELETE FROM suppliers;
    DELETE FROM roadmap_tasks;
    DELETE FROM budget_items;
    DELETE FROM discount_codes;
    DELETE FROM landed_cost_scenarios;
  `);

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

  // 18 HIGH-STREET DROP 01 PIECES — LOCAL PAKISTAN STOCK (INVESTOR BATCH $5K-$10K)
  // Bulk Landed Cost includes: Factory Unit + Custom Woven Falcon Label + Freight/Duty + Frosted Zip Bag
  const seedProducts = [
    // ── MEN'S HIGH-STREET EDIT (8 PIECES: PF-01 .. PF-08) ─────────────────────
    [
      "heavyweight-boxy-tee-ivory",
      "PF-01",
      "Heavyweight 280GSM Falcon Boxy Tee — Bone Ivory",
      "men",
      "T-Shirt",
      2950,
      3950,
      34.0,
      4.7,
      260,
      1180,
      "Alibaba / Guangzhou Bulk OEM (Private Label)",
      alibabaBulkUrl("men 280gsm heavyweight combed cotton boxy drop shoulder t shirt custom embroidery"),
      s1688Url("280g heavyweight boxy cotton tee custom logo"),
      "Bulk OEM 150 pcs/color · Custom Paragon Falcon woven neck tag + chest embroidery",
      "High-Street Heavyweight Boxy Tee (Rs 3,950 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'0" (183 cm) · wearing Size L',
      "Our flagship everyday tee cut from dense 280GSM combed cotton jersey with a crisp 2.8cm ribbed mock crew collar, dropped shoulders, and a subtle matte-black Falcon silhouette embroidered at the left chest. Holds an architectural boxy drape all day.",
      "280GSM 100% Combed Ring-Spun Cotton · Pre-Shrunk Enzyme Wash",
      "Relaxed boxy high-street fit. Choose your true size for the signature drape, or size down for a closer fit.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Bone Ivory", hex: "#EAE5DA" },
        { name: "Washed Charcoal", hex: "#353638" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-tee-ivory.jpg"]),
      JSON.stringify({ S: 38, M: 64, L: 58, XL: 28 }),
      4.9,
      34,
      "BESTSELLER",
      1,
    ],
    [
      "heavyweight-washed-tee-charcoal",
      "PF-02",
      "Heavyweight 280GSM Washed Boxy Tee — Charcoal",
      "men",
      "T-Shirt",
      3150,
      4250,
      36.0,
      5.0,
      260,
      1240,
      "Alibaba / Guangzhou Bulk OEM (Private Label)",
      alibabaBulkUrl("men 280gsm pigment dyed washed charcoal oversized drop shoulder cotton t shirt"),
      s1688Url("280g pigment washed oversized tee charcoal"),
      "Bulk OEM 150 pcs/color · Custom Paragon Falcon woven neck label + hangtag",
      "Garment-Dyed Heavyweight Oversized Tee (Rs 4,250 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'1" (185 cm) · wearing Size L',
      "Garment-dyed and stone-washed for a rich vintage charcoal patina right out of the bag. Built on our signature 280GSM drop-shoulder block with reinforced double-needle hems that resist collar bacon and shrinkage.",
      "280GSM Pigment-Dyed Combed Cotton · Bio-Polished Finish",
      "Slightly oversized street fit. Pairs effortlessly with stone-sand pleated trousers or relaxed chinos.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Washed Charcoal", hex: "#36373A" },
        { name: "Midnight Black", hex: "#141414" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-tee-charcoal.jpg"]),
      JSON.stringify({ S: 32, M: 54, L: 52, XL: 24 }),
      4.9,
      27,
      "280GSM COTTON",
      1,
    ],
    [
      "stone-pleated-wide-trousers",
      "PF-03",
      "Double-Pleated Relaxed Wide Trousers — Stone Sand",
      "men",
      "Trousers",
      5450,
      6950,
      68.0,
      9.4,
      360,
      2150,
      "Alibaba / Ningbo Tailored Bottoms OEM",
      alibabaBulkUrl("men double pleated relaxed wide leg cotton twill tailored trousers beige stone"),
      s1688Url("men double pleated wide leg twill trousers sand"),
      "Bulk OEM 120 pcs/color · Custom Paragon Falcon waistband label + frosted bag",
      "Tailored Wide-Leg Pleated Trousers (Rs 6,950 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'0" (183 cm) · wearing Size M (32)',
      "Tailored high-street trousers cut with deep double front pleats, an extended hook-and-bar waistband tab, and a clean full-length wide leg that drapes sharply over loafers or low-top sneakers. Breathable enough for Karachi heat yet structured for evenings.",
      "310GSM High-Twist Cotton-Twill Blend · Crisp Crease Retention",
      "Mid-to-high rise relaxed wide leg. Order your true waist size: S (28–30), M (31–32), L (33–34), XL (35–36).",
      "Ningbo, China",
      "Ningbo Architectural Trousers Mill",
      JSON.stringify([
        { name: "Stone Sand", hex: "#C8BCA8" },
        { name: "Charcoal Slate", hex: "#3E3F42" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-pleated-trousers.jpg"]),
      JSON.stringify({ S: 24, M: 42, L: 38, XL: 18 }),
      5.0,
      29,
      "BESTSELLER",
      1,
    ],
    [
      "slate-olive-twill-cargo-trousers",
      "PF-04",
      "Architectural Relaxed Twill Cargo Trousers — Olive",
      "men",
      "Trousers",
      5850,
      7450,
      72.0,
      10.0,
      380,
      2280,
      "Alibaba / Ningbo Tailored Bottoms OEM",
      alibabaBulkUrl("men minimalist relaxed straight wide leg cotton twill cargo pants olive flat pockets"),
      s1688Url("minimalist straight cotton twill cargo trousers olive"),
      "Bulk OEM 120 pcs/color · Custom Paragon Falcon label + matte metal buttons",
      "Clean Architectural Twill Cargo (Rs 7,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'11" (180 cm) · wearing Size M (32)',
      "A refined high-street take on utility trousers — crafted in brushed 320GSM cotton twill with flat, low-profile bellows side pockets and a straight relaxed leg that avoids sloppy bulk. Finished with reinforced tonal stitching.",
      "320GSM Brushed Peached Cotton Twill · Matte Horn-Tone Button",
      "Relaxed straight silhouette from thigh to hem. True to standard waist sizing.",
      "Ningbo, China",
      "Ningbo Architectural Trousers Mill",
      JSON.stringify([
        { name: "Slate Olive", hex: "#5A6053" },
        { name: "Obsidian Black", hex: "#191A1B" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-cargo-olive.jpg"]),
      JSON.stringify({ S: 22, M: 38, L: 36, XL: 16 }),
      4.9,
      21,
      "DROP 01",
      1,
    ],
    [
      "midnight-relaxed-everyday-chinos",
      "PF-05",
      "Relaxed Straight-Fit Everyday Chino Trousers — Black",
      "men",
      "Trousers",
      4950,
      6450,
      61.0,
      8.5,
      340,
      1960,
      "Alibaba / Ningbo Tailored Bottoms OEM",
      alibabaBulkUrl("men relaxed straight fit heavyweight cotton chino trousers black minimalist"),
      s1688Url("men relaxed straight cotton chino pants black"),
      "Bulk OEM 120 pcs/color · Custom Paragon Falcon woven waist tag",
      "Everyday Relaxed Straight Chino (Rs 6,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'0" (183 cm) · wearing Size M (32)',
      "Your daily anchor trouser — cut in breathable 295GSM compact cotton twill with 2% comfort stretch, clean slash pockets, and a modern straight leg that pairs equally well with boxy tees, knit polos, or linen shirts.",
      "295GSM Compact Cotton Twill (98% Cotton, 2% Elastane)",
      "Clean straight leg with comfortable thigh room. True to waist size.",
      "Ningbo, China",
      "Ningbo Architectural Trousers Mill",
      JSON.stringify([
        { name: "Midnight Black", hex: "#161719" },
        { name: "Warm Khaki", hex: "#B9A88E" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-chinos-black.jpg"]),
      JSON.stringify({ S: 28, M: 46, L: 42, XL: 20 }),
      4.8,
      19,
      "ESSENTIAL",
      1,
    ],
    [
      "open-knit-johnny-polo-black",
      "PF-06",
      "Textured Open-Knit Johnny Collar Polo — Noir",
      "men",
      "Polo",
      4450,
      5950,
      56.0,
      7.8,
      290,
      1760,
      "Alibaba / Dongguan Flat-Knit Factory",
      alibabaBulkUrl("men textured waffle knit buttonless johnny collar polo shirt black cotton"),
      s1688Url("men textured knit johnny collar polo black"),
      "Bulk OEM 100 pcs/color · Custom Paragon Falcon neck label",
      "Textured Buttonless Knit Polo (Rs 5,950 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'0" (183 cm) · wearing Size L',
      "Elevated buttonless Johnny-collar polo flat-knitted in breathable waffle-textured cotton yarn. Features ribbed sleeve cuffs and a softly structured hem that sits cleanly without needing to be tucked in.",
      "12-Gauge Breathable Combed Cotton Waffle Knit",
      "Clean smart-relaxed drape. True to size for an effortless evening or cafe look.",
      "Dongguan, China",
      "Dongguan Dalang Knitwear Mill",
      JSON.stringify([
        { name: "Midnight Noir", hex: "#141414" },
        { name: "Oatmeal Ecru", hex: "#DDD5C7" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-relaxed-polo.jpg"]),
      JSON.stringify({ S: 20, M: 34, L: 32, XL: 14 }),
      4.9,
      23,
      "KNIT EDIT",
      1,
    ],
    [
      "vertical-weave-linen-camp-shirt",
      "PF-07",
      "Vertical-Weave Linen Blend Camp Shirt — Ecru",
      "men",
      "Shirt",
      4950,
      6450,
      59.0,
      8.2,
      280,
      1890,
      "Alibaba / Shaoxing Linen Shirting Mill",
      alibabaBulkUrl("men relaxed camp collar linen cotton blend textured short sleeve shirt ecru"),
      s1688Url("men linen cotton camp collar shirt ivory"),
      "Bulk OEM 100 pcs/color · Custom Paragon Falcon woven collar tag",
      "Breathable Camp-Collar Linen Shirt (Rs 6,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'0" (183 cm) · wearing Size L',
      "Built for Pakistan's warm weather — woven from a cool 55% linen / 45% long-staple cotton blend with subtle vertical slub texture, a relaxed open camp collar, and natural matte buttons.",
      "195GSM Linen-Cotton Slub Weave · Pre-Washed Soft Handfeel",
      "Relaxed breezy drape. Wear solo or layered unbuttoned over our 280GSM Bone Ivory Tee.",
      "Shaoxing, China",
      "Shaoxing Natural Fiber Shirting Mill",
      JSON.stringify([
        { name: "Natural Ecru", hex: "#ECE6D9" },
        { name: "Espresso", hex: "#3D2D24" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-linen-shirt.jpg"]),
      JSON.stringify({ S: 18, M: 30, L: 28, XL: 12 }),
      4.9,
      18,
      "LINEN BLEND",
      1,
    ],
    [
      "brushed-corduroy-utility-overshirt",
      "PF-08",
      "Brushed Corduroy Utility Overshirt — Espresso",
      "men",
      "Overshirt",
      6950,
      9450,
      88.0,
      12.2,
      420,
      2690,
      "Alibaba / Guangzhou Heavy Outerwear OEM",
      alibabaBulkUrl("men heavyweight 8 wale brushed corduroy shacket overshirt brown espresso"),
      s1688Url("men heavyweight corduroy overshirt espresso brown"),
      "Bulk OEM 80 pcs/color · Custom Paragon Falcon woven tag + spare buttons",
      "Heavyweight Corduroy Shacket Overshirt (Rs 9,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'1" (185 cm) · wearing Size L',
      "Substantial 8-wale brushed cotton corduroy overshirt designed for effortless layering over a bone-ivory tee. Finished with dual button-flap chest pockets, side welt hand pockets, and matte tonal buttons.",
      "360GSM 8-Wale 100% Cotton Corduroy · Brushed Velvet Hand",
      "Boxy layering fit designed to sit comfortably over tees or fine knits.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Deep Espresso", hex: "#3E2C22" },
        { name: "Charcoal Bark", hex: "#2E2E2D" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-corduroy-shacket.jpg"]),
      JSON.stringify({ S: 14, M: 24, L: 22, XL: 10 }),
      5.0,
      16,
      "LIMITED",
      1,
    ],

    // ── WOMEN'S HIGH-STREET EDIT (6 PIECES: PF-09 .. PF-14 — 100% FEMALE MODELS) ──
    [
      "women-heavyweight-boxy-tee-chalk",
      "PF-09",
      "Women's 260GSM Cropped Boxy Tee — Chalk White",
      "women",
      "T-Shirt",
      2850,
      3750,
      32.0,
      4.45,
      250,
      1120,
      "Alibaba / Guangzhou Bulk OEM (Private Label)",
      alibabaBulkUrl("women 260gsm heavyweight cropped boxy cotton t shirt thick collar white"),
      s1688Url("women 260g boxy cropped white cotton tee"),
      "Bulk OEM 150 pcs/color · Custom Paragon Falcon woven neck tag",
      "Women's Heavyweight Boxy Tee (Rs 3,750 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'6" (168 cm) · wearing Size S',
      "A crisp, non-sheer 260GSM combed-cotton boxy tee cut to sit cleanly right at the waistband of high-rise pleated trousers. Features a thick structured crew collar and softly dropped sleeves for effortless daily polish.",
      "260GSM 100% Combed Cotton Jersey · Zero-Sheer Dense Knit",
      "Modern relaxed boxy cut at waist length. True to size.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Chalk White", hex: "#F4F1EA" },
        { name: "Obsidian Black", hex: "#151515" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-tee-chalk.jpg"]),
      JSON.stringify({ S: 42, M: 52, L: 34, XL: 16 }),
      4.9,
      28,
      "BESTSELLER",
      1,
    ],
    [
      "women-high-waist-pleated-trousers",
      "PF-10",
      "Women's High-Waist Pleated Wide Trousers — Taupe",
      "women",
      "Trousers",
      5250,
      6950,
      64.0,
      8.9,
      340,
      2050,
      "Alibaba / Ningbo Tailored Bottoms OEM",
      alibabaBulkUrl("women high waisted double pleated wide leg tailored trousers taupe beige"),
      s1688Url("women high waist pleated wide leg trousers taupe"),
      "Bulk OEM 120 pcs/color · Custom Paragon Falcon waist label",
      "Women's High-Waist Tailored Wide Trousers (Rs 6,950 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'7" (170 cm) · wearing Size S',
      "Elongating high-waist wide-leg trousers tailored with twin front pleats, clean side pockets, and a fluid suiting drape that moves seamlessly from university and office hours to evening dinners.",
      "290GSM Fluid Suiting Twill · Crease-Resistant Finish",
      "High-rise tailored waist with relaxed full-length wide leg.",
      "Ningbo, China",
      "Ningbo Architectural Trousers Mill",
      JSON.stringify([
        { name: "Warm Taupe", hex: "#A59B8E" },
        { name: "Noir Black", hex: "#161616" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-pleated-trousers.jpg"]),
      JSON.stringify({ S: 30, M: 40, L: 28, XL: 14 }),
      5.0,
      24,
      "SIGNATURE",
      1,
    ],
    [
      "women-washed-boxy-hoodie-charcoal",
      "PF-11",
      "Women's 440GSM Heavyweight Boxy Hoodie — Charcoal",
      "women",
      "Hoodie",
      6450,
      8450,
      82.0,
      11.4,
      410,
      2480,
      "Alibaba / Guangzhou Bulk OEM (Private Label)",
      alibabaBulkUrl("women 440gsm washed charcoal heavyweight boxy pullover hoodie drop shoulder"),
      s1688Url("440g washed charcoal boxy hoodie"),
      "Bulk OEM 100 pcs/color · Custom Paragon Falcon woven neck tag",
      "Heavyweight Washed Boxy Hoodie (Rs 8,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'6" (168 cm) · wearing Size M',
      "Substantial 440GSM cotton French-terry pullover hoodie featuring a double-lined self-standing hood (no cheap drawstrings), dropped shoulders, kangaroo pocket, and an acid-washed charcoal finish.",
      "440GSM 100% Cotton Loopback Fleece · Enzyme Acid Wash",
      "Structured oversized boxy fit. Take true size for relaxed street drape.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Washed Charcoal", hex: "#38393B" },
        { name: "Heather Oat", hex: "#CFC9BC" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-boxy-hoodie.jpg"]),
      JSON.stringify({ S: 24, M: 32, L: 24, XL: 12 }),
      4.9,
      22,
      "440GSM FLEECE",
      1,
    ],
    [
      "women-fine-ribbed-knit-cardigan",
      "PF-12",
      "Women's Fine Ribbed Knit Cardigan — Soft Oat",
      "women",
      "Knitwear",
      5650,
      7450,
      70.0,
      9.7,
      320,
      2180,
      "Alibaba / Dongguan Flat-Knit Factory",
      alibabaBulkUrl("women minimalist fine ribbed crew neck button knit cardigan oatmeal beige"),
      s1688Url("women fine ribbed knit crew cardigan oatmeal"),
      "Bulk OEM 100 pcs/color · Custom Paragon Falcon woven collar tag",
      "Minimalist Ribbed Crew Cardigan (Rs 7,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'7" (170 cm) · wearing Size S',
      "Soft vertical-ribbed crew-neck cardigan knitted in a breathable cotton-viscose yarn with matte horn-tone buttons. Wear buttoned up as a sculpted knit top or layered loosely over our Chalk White Boxy Tee.",
      "12-Gauge Cotton-Viscose Fine Rib Knit · Soft Non-Itch Finish",
      "Tailored yet comfortable fit that pairs cleanly with high-waist wide trousers.",
      "Dongguan, China",
      "Dongguan Dalang Knitwear Mill",
      JSON.stringify([
        { name: "Soft Oat", hex: "#CBBBA7" },
        { name: "Espresso", hex: "#3C2D25" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-cardigan.jpg"]),
      JSON.stringify({ S: 22, M: 28, L: 20, XL: 10 }),
      4.9,
      17,
      "KNIT EDIT",
      0,
    ],
    [
      "women-belted-linen-shirt-dress",
      "PF-13",
      "Women's Belted Linen-Blend Midi Shirt Dress — Sand",
      "women",
      "Shirt",
      5950,
      7950,
      72.0,
      10.0,
      330,
      2250,
      "Alibaba / Shaoxing Linen Shirting Mill",
      alibabaBulkUrl("women minimalist belted linen cotton blend midi shirt dress sand beige"),
      s1688Url("women belted linen blend midi shirt dress beige"),
      "Bulk OEM 80 pcs/color · Custom Paragon Falcon woven neck tag",
      "Minimalist Belted Linen Shirt Dress (Rs 7,950 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'8" (173 cm) · wearing Size S',
      "Effortless warm-weather shirt dress cut in airy sand linen-cotton with a concealed placket, removable waist tie belt, and clean midi hem. Designed for smart daytime wear across Karachi, Lahore, and Islamabad.",
      "190GSM Breathable Linen-Cotton Weave · Concealed Placket",
      "Relaxed tailored fit with adjustable waist tie.",
      "Shaoxing, China",
      "Shaoxing Natural Fiber Shirting Mill",
      JSON.stringify([
        { name: "Warm Sand", hex: "#DDD3C0" },
        { name: "Ivory Chalk", hex: "#EFECE4" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-shirt-dress.jpg"]),
      JSON.stringify({ S: 18, M: 24, L: 18, XL: 8 }),
      4.9,
      15,
      "DROP 01",
      0,
    ],
    [
      "women-relaxed-tailored-blazer",
      "PF-14",
      "Women's Relaxed Everyday Tailored Blazer — Espresso",
      "women",
      "Outerwear",
      8450,
      11950,
      108.0,
      15.0,
      450,
      3290,
      "Alibaba / Ningbo Tailored Bottoms OEM",
      alibabaBulkUrl("women relaxed single breasted tailored blazer espresso brown minimalist"),
      s1688Url("women relaxed tailored single breasted blazer brown"),
      "Bulk OEM 80 pcs/color · Custom Paragon Falcon woven label + satin half-lining",
      "Relaxed Architectural Blazer (Rs 11,950 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'7" (170 cm) · wearing Size S',
      "Single-breasted relaxed blazer cut in smooth espresso suiting with clean structured shoulders, breathable lining, and tonal horn-style buttons. Instantly elevates our Chalk Boxy Tee and Taupe Wide Trousers.",
      "340GSM Structured Poly-Viscose Suiting · Breathable Lining",
      "Modern slightly relaxed tailoring; select true size.",
      "Ningbo, China",
      "Ningbo Architectural Trousers Mill",
      JSON.stringify([
        { name: "Deep Espresso", hex: "#3A2A22" },
        { name: "Charcoal Noir", hex: "#1B1B1B" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-blazer.jpg"]),
      JSON.stringify({ S: 14, M: 20, L: 16, XL: 8 }),
      5.0,
      14,
      "LIMITED",
      0,
    ],

    // ── UNISEX / EVERYDAY ESSENTIALS (4 PIECES: PF-15 .. PF-18) ───────────────
    [
      "falcon-embroidered-boxy-tee-sage",
      "PF-15",
      "Signature Falcon 280GSM Boxy Tee — Stone Sage",
      "unisex",
      "T-Shirt",
      3250,
      4250,
      37.0,
      5.15,
      260,
      1280,
      "Alibaba / Guangzhou Bulk OEM (Private Label)",
      alibabaBulkUrl("unisex 280gsm heavyweight boxy cotton t shirt sage green custom chest embroidery"),
      s1688Url("280g washed sage heavyweight boxy tee"),
      "Bulk OEM 150 pcs/color · Custom Paragon Falcon chest embroidery + woven tag",
      "Signature Embroidered Heavyweight Tee (Rs 4,250 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'11" (180 cm) · wearing Size L',
      "Muted washed stone-sage heavyweight tee featuring our crisp micro-embroidered black Paragon Falcon icon at the chest, thick stay-flat collar rib, and relaxed unisex boxy proportions.",
      "280GSM 100% Combed Cotton · Garment-Washed Stone Sage",
      "Unisex relaxed boxy fit. Women seeking a neater fit can size down one.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Stone Sage", hex: "#8B9384" },
        { name: "Bone Ivory", hex: "#EAE5DA" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-tee-sage.jpg"]),
      JSON.stringify({ S: 34, M: 52, L: 48, XL: 22 }),
      5.0,
      25,
      "SIGNATURE",
      1,
    ],
    [
      "heavyweight-washed-pullover-hoodie",
      "PF-16",
      "440GSM Washed Loopback Pullover Hoodie — Slate",
      "unisex",
      "Hoodie",
      6450,
      8450,
      82.0,
      11.4,
      410,
      2480,
      "Alibaba / Guangzhou Bulk OEM (Private Label)",
      alibabaBulkUrl("unisex 440gsm heavy cotton loopback pullover hoodie washed slate dark grey"),
      s1688Url("440g unisex washed slate boxy hoodie"),
      "Bulk OEM 100 pcs/color · Custom Paragon Falcon woven neck tag + frosted zip bag",
      "Unisex Heavyweight Washed Hoodie (Rs 8,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 5\'11" (180 cm) · wearing Size L',
      "Our unisex 440GSM heavyweight pullover hoodie engineered with zero drawstrings, structured double-layer hood, thick rib cuffs, and an authentic sun-faded slate wash.",
      "440GSM 100% Cotton Heavy French Terry · Pre-Shrunk",
      "Unisex boxy street fit with structured drop shoulders.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Washed Slate", hex: "#3B3C3E" },
        { name: "Jet Black", hex: "#141414" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/cat-unisex-edit.jpg"]),
      JSON.stringify({ S: 22, M: 38, L: 36, XL: 18 }),
      4.9,
      20,
      "440GSM FLEECE",
      0,
    ],
    [
      "ribbed-quarter-zip-knit-oat",
      "PF-17",
      "Ribbed Heavyweight Quarter-Zip Knit — Heather Oat",
      "unisex",
      "Knitwear",
      5950,
      7950,
      74.0,
      10.3,
      350,
      2340,
      "Alibaba / Dongguan Flat-Knit Factory",
      alibabaBulkUrl("unisex fisherman ribbed quarter zip cotton knit sweater oatmeal heather"),
      s1688Url("ribbed quarter zip knit sweater oatmeal"),
      "Bulk OEM 80 pcs/color · Custom brushed metal puller + woven neck label",
      "Fisherman Ribbed Quarter-Zip Knit (Rs 7,950 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      'Model is 6\'0" (183 cm) · wearing Size L',
      "Chunky 7-gauge fisherman-ribbed cotton-blend quarter-zip sweater with a structured stand collar and smooth brushed metal zipper. Built for crisp Islamabad, Lahore, and Karachi winter evenings.",
      "7-Gauge Combed Cotton-Blend Fisherman Rib · Brushed Metal Zip",
      "Relaxed tailored knit fit. Layer cleanly over our Bone Ivory Boxy Tee.",
      "Dongguan, China",
      "Dongguan Dalang Knitwear Mill",
      JSON.stringify([
        { name: "Heather Oat", hex: "#C8BFA9" },
        { name: "Charcoal", hex: "#353638" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-halfzip.jpg"]),
      JSON.stringify({ S: 16, M: 28, L: 26, XL: 12 }),
      4.9,
      15,
      "ESSENTIAL",
      0,
    ],
    [
      "unstructured-twill-falcon-cap",
      "PF-18",
      "Unstructured Washed Cotton Twill Cap — Sand",
      "unisex",
      "Accessories",
      2450,
      3450,
      24.0,
      3.35,
      180,
      860,
      "Alibaba / Guangzhou Headwear OEM",
      alibabaBulkUrl("unstructured 6 panel brushed washed cotton twill dad cap beige sand metal clasp"),
      s1688Url("minimalist washed cotton twill cap sand"),
      "Bulk OEM 200 pcs · High-margin add-on to push cart over Rs 5,000 Free Shipping",
      "Minimalist Everyday Cap (Rs 3,450 retail tier)",
      "2-4 Working Days (Karachi Hub COD)",
      "One Size Adjustable · 55–61 cm",
      "Clean, low-profile 6-panel washed cotton twill cap with soft brushed finish, breathable interior sweatband, and matte metal back strap clasp. The ideal everyday add-on piece.",
      "300GSM Brushed Washed Cotton Twill · Matte Metal Clasp",
      "Unstructured relaxed crown; adjustable one-size fits all.",
      "Guangzhou, China",
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      JSON.stringify([
        { name: "Washed Sand", hex: "#D2C7B5" },
        { name: "Washed Black", hex: "#1C1C1C" },
      ]),
      JSON.stringify(["OS"]),
      JSON.stringify(["/images/prod-cashmere-cap.jpg"]),
      JSON.stringify({ OS: 95 }),
      4.9,
      21,
      "EVERYDAY",
      0,
    ],
  ];

  for (const p of seedProducts) {
    insertProduct.run(...p);
  }

  // Seed Authentic High-Street Customer Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, customer_name, city, rating, verified_size, comment)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const seedReviews = [
    [1, "Hamza Siddiqui", "Karachi", 5, "L", "Finally a Pakistani brand doing real 280GSM boxy tees under 3k. The collar sits flat and doesn't go loose after washing, and delivery in DHA Karachi took less than 24 hours."],
    [1, "Bilal Tariq", "Lahore", 5, "M", "The Bone Ivory color + tiny black Falcon embroidery looks super clean. Same heavy drape you see at international high-street stores, packed neatly in a frosted zip bag."],
    [2, "Usman Farooq", "Islamabad", 5, "L", "Washed charcoal color looks even better in person. Zero shrinkage after first wash."],
    [3, "Zainab & Saad", "Lahore", 5, "M", "Ordered the Stone Sand pleated trousers for my brother — the crease and wide-leg fall over loafers is spot on. Already ordering the Olive Cargos next."],
    [4, "Daniyal Raza", "Karachi", 5, "L", "Best cargo silhouette in Pakistan right now — flat pockets so they don't look bulky, super comfortable twill fabric."],
    [6, "Taimoor Khan", "Islamabad", 5, "M", "Wore the black open-knit Johnny polo to dinner in F-6. Breathable knit and looks easily twice the price."],
    [9, "Ayesha Malik", "Karachi", 5, "S", "Love that the Chalk White tee is completely non-sheer and hits right at the waist of my wide-leg trousers. Got it in 2 days on COD."],
    [10, "Hina Javed", "Lahore", 5, "M", "The Warm Taupe high-waist trousers fit like tailored Zara pants. Super flattering drape and arrived neatly steam-pressed."],
    [11, "Sara Qureshi", "Islamabad", 5, "M", "Proper heavy 440GSM fabric — hood actually stands up cleanly on its own. Worth every rupee."],
    [15, "Omar Sheikh", "Faisalabad", 5, "L", "Ordered the Stone Sage Falcon Tee + Black Chinos to hit free delivery. Both fit accurately to the size chart!"],
  ];

  for (const r of seedReviews) {
    insertReview.run(...r);
  }

  // Seed Realistic Local Pakistan Pick-Pack-Ship Sample Orders (PostEx / TCS COD)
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
      "PF-2026-3001",
      "Hamza Siddiqui",
      "0300-8421190",
      "hamza.s@gmail.com",
      "Karachi",
      "House 14-B, Street 6, DHA Phase 5, Karachi",
      "cod",
      null,
      8400,
      null,
      0,
      0,
      8400,
      3330,
      4820,
      "PostEx Same-Day Express",
      "BATCH-GZ-01",
      "PEX-KHI-884120",
      "delivered",
      JSON.stringify([
        {
          productId: 1,
          sku: "PF-01",
          slug: "heavyweight-boxy-tee-ivory",
          name: "Heavyweight 280GSM Falcon Boxy Tee — Bone Ivory",
          image: "/images/prod-tee-ivory.jpg",
          size: "L",
          color: "Bone Ivory",
          qty: 1,
          unitPricePkr: 2950,
          landedCostPkr: 1180,
          supplierName: "Guangzhou Panyu Heavyweight Knitwear OEM",
        },
        {
          productId: 3,
          sku: "PF-03",
          slug: "stone-pleated-wide-trousers",
          name: "Double-Pleated Relaxed Wide Trousers — Stone Sand",
          image: "/images/prod-men-pleated-trousers.jpg",
          size: "L",
          color: "Stone Sand",
          qty: 1,
          unitPricePkr: 5450,
          landedCostPkr: 2150,
          supplierName: "Ningbo Architectural Trousers Mill",
        },
      ] satisfies OrderItem[]),
      "Packed at Karachi hub — delivered in 24h COD",
      "2026-12-10 14:20:00",
    ],
    [
      "PF-2026-3002",
      "Ayesha Malik",
      "0321-4490812",
      "ayesha.m@gmail.com",
      "Lahore",
      "House 22, Block H, Gulberg II, Lahore",
      "jazzcash",
      "JC-7712049",
      8100,
      "PREPAID200",
      200,
      0,
      7900,
      3170,
      4480,
      "PostEx / TCS Express",
      "BATCH-GZ-01",
      "PEX-LHE-551920",
      "dispatched",
      JSON.stringify([
        {
          productId: 9,
          sku: "PF-09",
          slug: "women-heavyweight-boxy-tee-chalk",
          name: "Women's 260GSM Cropped Boxy Tee — Chalk White",
          image: "/images/prod-women-tee-chalk.jpg",
          size: "S",
          color: "Chalk White",
          qty: 1,
          unitPricePkr: 2850,
          landedCostPkr: 1120,
          supplierName: "Guangzhou Panyu Heavyweight Knitwear OEM",
        },
        {
          productId: 10,
          sku: "PF-10",
          slug: "women-high-waist-pleated-trousers",
          name: "Women's High-Waist Pleated Wide Trousers — Taupe",
          image: "/images/prod-pleated-trousers.jpg",
          size: "S",
          color: "Warm Taupe",
          qty: 1,
          unitPricePkr: 5250,
          landedCostPkr: 2050,
          supplierName: "Ningbo Architectural Trousers Mill",
        },
      ] satisfies OrderItem[]),
      "Prepaid JazzCash — steam-checked & dispatched",
      "2026-12-11 16:40:00",
    ],
    [
      "PF-2026-3003",
      "Omar Sheikh",
      "0301-8223109",
      "omar.s@gmail.com",
      "Islamabad",
      "House 9, Street 18, Sector F-7/2, Islamabad",
      "cod",
      null,
      9100,
      null,
      0,
      0,
      9100,
      3560,
      5290,
      "PostEx / TCS Express",
      "BATCH-GZ-01",
      "TCS-ISB-990211",
      "packed",
      JSON.stringify([
        {
          productId: 15,
          sku: "PF-15",
          slug: "falcon-embroidered-boxy-tee-sage",
          name: "Signature Falcon 280GSM Boxy Tee — Stone Sage",
          image: "/images/prod-tee-sage.jpg",
          size: "L",
          color: "Stone Sage",
          qty: 1,
          unitPricePkr: 3250,
          landedCostPkr: 1280,
          supplierName: "Guangzhou Panyu Heavyweight Knitwear OEM",
        },
        {
          productId: 4,
          sku: "PF-04",
          slug: "slate-olive-twill-cargo-trousers",
          name: "Architectural Relaxed Twill Cargo Trousers — Olive",
          image: "/images/prod-men-cargo-olive.jpg",
          size: "L",
          color: "Slate Olive",
          qty: 1,
          unitPricePkr: 5850,
          landedCostPkr: 2280,
          supplierName: "Ningbo Architectural Trousers Mill",
        },
      ] satisfies OrderItem[]),
      "Ready for 4 PM PostEx rider pickup",
      "2026-12-12 11:15:00",
    ],
  ];

  for (const o of seedOrders) {
    insertOrder.run(...o);
  }

  // Seed Bulk Private-Label China + Local Pick-Pack-Ship Partners
  const insertSupplier = db.prepare(`
    INSERT INTO suppliers (
      name, city, specialty, platform, moq_pcs, unit_cost_cny_min,
      unit_cost_cny_max, lead_time_days, sample_status, contact_handle, rating, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedSuppliers = [
    [
      "Guangzhou Panyu Heavyweight Knitwear OEM",
      "Guangzhou, Guangdong",
      "280GSM Boxy Tees, 440GSM Washed Hoodies, Corduroy Overshirts & Twill Caps (Custom Logo)",
      "Alibaba",
      100,
      24,
      88,
      16,
      "approved",
      "Alibaba Trade Assurance OEM (Custom Woven Tag + Embroidery)",
      5.0,
      "Sews custom Paragon Falcon matte-black neck labels + packs in frosted zip bags at factory.",
    ],
    [
      "Ningbo Architectural Trousers Mill",
      "Ningbo, Zhejiang",
      "Double-Pleated Wide Trousers, Relaxed Twill Cargos, Everyday Chinos & Tailored Blazers",
      "Alibaba",
      100,
      61,
      108,
      18,
      "approved",
      "Alibaba Verified Garment Mill (100 pcs/color MOQ)",
      4.9,
      "Consistent waist grading S(28-30) to XL(35-36) tailored for Pakistani & Asian builds.",
    ],
    [
      "Dongguan Dalang Knitwear Mill",
      "Dongguan, Guangdong",
      "Textured Open-Knit Johnny Polos, Fisherman Quarter-Zips & Women's Ribbed Cardigans",
      "1688",
      80,
      56,
      74,
      15,
      "sample_ordered",
      "1688 Direct + Guangzhou Consolidation Forwarder (DDP Sea/Air)",
      4.9,
      "12-gauge cotton-rich breathable knitwear suited for Pakistan spring/autumn/winter.",
    ],
    [
      "Shaoxing Natural Fiber Shirting Mill",
      "Shaoxing, Zhejiang",
      "Vertical-Weave Linen-Cotton Camp Shirts & Women's Belted Midi Shirt Dresses",
      "Alibaba",
      80,
      59,
      72,
      15,
      "approved",
      "Alibaba Trade Assurance Linen Specialist",
      4.9,
      "Pre-washed 55/45 linen-cotton blend with zero post-wash shrinkage.",
    ],
    [
      "Faisalabad / Lahore Export-Surplus Cotton OEM (Fast Local Restock)",
      "Faisalabad / Lahore, Pakistan",
      "Zero-Duty Fast Restock for 280GSM Combed Cotton Boxy Tees & 440GSM Loopback Hoodies",
      "Made-in-China",
      100,
      28,
      70,
      10,
      "contacted",
      "Local Export Factory Backup (Saves 25-35% Import Duty on Cotton Basics)",
      4.8,
      "Hybrid advantage: import woven trousers/knits from China, restock fast-selling cotton tees locally with zero customs delay.",
    ],
  ];

  for (const s of seedSuppliers) {
    insertSupplier.run(...s);
  }

  // Seed USD $5,000 - $10,000 Investor Launch Roadmap
  const insertTask = db.prepare(`
    INSERT INTO roadmap_tasks (
      phase, week_label, title, description, category, status, due_day, owner_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedTasks = [
    ["Phase 1", "Week 1", "Launch Ready High-Street Storefront (Tees, Trousers, Polos & Hoodies)", "Live storefront on paragon-falcon.vercel.app priced Rs 2,450–8,450 with WhatsApp +92 321 1754734 and PostEx/TCS COD.", "Branding", "done", 3, "Ready to pitch investors immediately."],
    ["Phase 1", "Week 1–2", "Close Seed Investor ($5,000–$10,000 / PKR 14–28 Lac) on Clean Profit-Split", "Pitch live website + unit-economics sheet (60% gross margin, Rs 1,770–3,570 profit per unit) to close Batch 1 inventory & ad capital.", "Investment", "in_progress", 10, "45% inventory, 30% Meta Ads, 15% shoot/packaging, 10% COD buffer."],
    ["Phase 2", "Week 2–3", "Order Custom Paragon Falcon Woven Labels, Hangtags & 6–8 Hero SKUs", "Focus Batch 1 strictly on top 6–8 highest-velocity SKUs (Bone & Charcoal 280GSM Tees, Stone Pleated Trousers, Olive Cargos, Women's Tee & Trousers) — 150 pcs each.", "Sourcing", "pending", 21, "Never spread $5k across 20 SKUs — keep deep S/M/L/XL stock on heroes."],
    ["Phase 3", "Week 4–5", "Receive Karachi Stock, Set Up Pick-Pack-Ship Desk & PostEx/Trax Account", "Steam-check incoming shipment, tag every piece, integrate PostEx & TCS COD portals, and film 12 high-converting UGC Reels with real stock.", "Fulfillment", "pending", 35, "2-4 day delivery cuts COD return rate below 15%."],
    ["Phase 4", "Month 2", "Scale Meta & Instagram Reels Ads Across KHI, LHE, ISB & Tier-1 Cities", "Run Rs 15,000–25,000/day Meta Ads targeting 18–35 urban buyers with bundle offers (1 Tee + 1 Trouser = Rs 7,950 Free Delivery).", "Marketing", "pending", 55, "Target 30–50 orders/day = PKR 45–75 Lac monthly revenue."],
  ];

  for (const t of seedTasks) {
    insertTask.run(...t);
  }

  // Seed USD $5,000 ($14 Lac Lean) to $10,000 ($28 Lac Full) Investor Capital Allocation
  const insertBudget = db.prepare(`
    INSERT INTO budget_items (category, item_name, planned_pkr, lean_pkr, actual_pkr, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seedBudget = [
    ["Inventory", "Batch 1 Bulk Stock (6–8 Hero Tees & Trousers w/ Paragon Falcon Tags)", 1260000, 630000, 0, "planned", "45% of capital: ~750 pcs ($10k plan) or ~375 pcs ($5k lean plan) across top tees & trousers."],
    ["Marketing", "Meta Ads (Instagram & Facebook Reels) + Creator UGC Seeding", 840000, 420000, 0, "planned", "30% of capital: fuels daily COD order volume across Karachi, Lahore, Islamabad & nationwide."],
    ["Packaging", "Custom Woven Neck Labels, Hangtags, Frosted Zip Bags & Studio Shoot", 420000, 210000, 0, "planned", "15% of capital: matte-black woven tags, falcon embroidery setup, frosted bags & model Reels."],
    ["Operations", "COD Working Capital Buffer (PostEx/TCS 10-Day Remittance Float) + Domain", 280000, 140000, 0, "planned", "10% of capital: covers courier shipping float & fast restock while COD cash settles."],
  ];

  for (const b of seedBudget) {
    insertBudget.run(...b);
  }

  // Seed High-Street Conversion Discount Codes
  const insertDiscount = db.prepare(`
    INSERT INTO discount_codes (code, type, value, min_order_pkr, student_only, active, uses_count, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedDiscounts = [
    ["PREPAID200", "fixed", 200, 2500, 0, 1, 14, "Rs 200 instant savings on JazzCash, EasyPaisa & Bank IBFT prepaid orders"],
    ["FALCON10", "percent", 10, 5000, 0, 1, 22, "10% off welcome offer on orders above Rs 5,000"],
    ["BUNDLE500", "fixed", 500, 7500, 0, 1, 9, "Rs 500 off Tee + Trouser Combo orders above Rs 7,500"],
  ];

  for (const d of seedDiscounts) {
    insertDiscount.run(...d);
  }

  // Seed Bulk Investor Landed Cost Scenarios (China Bulk → Karachi Pick-Pack-Ship)
  const insertScenario = db.prepare(`
    INSERT INTO landed_cost_scenarios (
      name, product_name, qty, unit_price_cny, exchange_rate, shipping_mode,
      freight_pkr, customs_pct, packaging_pkr, selling_price_pkr, lama_price_pkr
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedScenarios = [
    ["Batch 1 Hero — 280GSM Boxy Tee (150 pcs)", "Heavyweight 280GSM Falcon Boxy Tee — Bone Ivory", 150, 34.0, 39.0, "sea", 22500, 24, 150, 2950, 3950],
    ["Batch 1 Hero — Double-Pleated Trousers (120 pcs)", "Double-Pleated Relaxed Wide Trousers — Stone Sand", 120, 68.0, 39.0, "sea", 31200, 24, 180, 5450, 6950],
    ["Batch 1 Hero — Olive Twill Cargos (120 pcs)", "Architectural Relaxed Twill Cargo Trousers — Olive", 120, 72.0, 39.0, "sea", 33600, 24, 180, 5850, 7450],
    ["Batch 1 Hero — 440GSM Washed Hoodie (100 pcs)", "Women's 440GSM Heavyweight Boxy Hoodie — Charcoal", 100, 82.0, 39.0, "sea", 35000, 24, 200, 6450, 8450],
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
    china_shipping_pkr: Number(row.china_shipping_pkr || 300),
    landed_cost_pkr: Number(row.landed_cost_pkr),
    source_platform: String(row.source_platform || "China Bulk OEM"),
    source_url: String(row.source_url || ""),
    dropship_search_url: String(row.dropship_search_url || ""),
    moq_note: String(row.moq_note || "Bulk OEM Batch · Custom Paragon Falcon Tag"),
    lama_style_match: String(row.lama_style_match || ""),
    delivery_window: String(row.delivery_window || "2-4 Working Days (Local Stock)"),
    model_info: String(row.model_info || 'Model is 6\'0" (183 cm) · wearing Size L'),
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
