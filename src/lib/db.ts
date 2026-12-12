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
      china_shipping_pkr INTEGER NOT NULL DEFAULT 750,
      landed_cost_pkr INTEGER NOT NULL,
      source_platform TEXT NOT NULL DEFAULT 'Made-in-China.com',
      source_url TEXT NOT NULL DEFAULT '',
      dropship_search_url TEXT NOT NULL DEFAULT '',
      moq_note TEXT NOT NULL DEFAULT '',
      lama_style_match TEXT NOT NULL DEFAULT '',
      delivery_window TEXT NOT NULL DEFAULT '10-15 Working Days',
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
      rating REAL NOT NULL DEFAULT 4.8,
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
      rating REAL NOT NULL DEFAULT 4.7,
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

  const seedProducts = [
    [
      "arch-heavyweight-graphic-tee",
      "PF-01",
      "Arch 240gsm Heavyweight Graphic Tee",
      "unisex",
      "Graphic Tee",
      2950,
      3950,
      36.0,
      5.0,
      550,
      1950,
      "Made-in-China.com",
      "https://fzglfz.en.made-in-china.com/product/atkYKRXAqypE/China-Custom-240GSM-Heavyweight-Cotton-Oversized-Graphic-Printed-T-Shirt.html",
      aliUrl("240gsm heavyweight cotton oversized graphic t-shirt minimal"),
      "MOQ 10 pcs / Single-pc Dropship via AliExpress or CJ",
      "High-Street Staple Tee Benchmark (Rs 3,950)",
      "10–15 Working Days",
      "Model is 6'0\" (183 cm) · 74 kg · wearing Size L",
      "Cut from 240gsm 100% combed ring-spun cotton with a crisp architectural chest motif in matte charcoal water-based ink. Holds its structured rib collar wash after wash — engineered for Pakistani weather and clean layering.",
      "240gsm Combed Cotton · 1.2\" Thick Rib Collar · Water-Based Screen Print",
      "Relaxed boxy drop-shoulder silhouette. Take your usual size for an intentional drape.",
      "Fuzhou Partner Mill",
      "Fuzhou Mulan Garment Co., Ltd.",
      JSON.stringify([
        { name: "Alabaster", hex: "#F2F0EA" },
        { name: "Obsidian", hex: "#171717" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-graphic-tee.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      4.9,
      2,
      "BESTSELLER",
      1,
    ],
    [
      "obsidian-450gsm-boxy-hoodie",
      "PF-02",
      "Obsidian 450gsm Boxy Pullover Hoodie",
      "unisex",
      "Hoodie",
      7150,
      8450,
      122.0,
      16.98,
      950,
      5704,
      "Made-in-China.com",
      "https://kangfulei.en.made-in-china.com/product/BnbpyPtMEsrw/China-Spring-American-Casual-Boxy-Style-Cut-Hooded-Pullover-Loose-450GSM-Pure-Color-Men-Women-Cotton-Blend-Hoodies.html",
      aliUrl("450gsm heavyweight boxy pullover hoodie washed cotton"),
      "MOQ 2 pcs (Direct Dropship Ready — 5.0/5 Supplier)",
      "Heavyweight Pullover Hoodie Benchmark (Rs 8,450)",
      "8–14 Working Days",
      "Model is 6'0\" (183 cm) · 75 kg · wearing Size L",
      "Heavyweight 450gsm brushed cotton fleece engineered with a structured double-layered hood, clean zero-drawstring neckline, and cropped boxy waist proportion. Built to hold shape through Lahore and Islamabad winters.",
      "450gsm Brushed Heavy Fleece · Double-Lined Hood · Pre-Shrunk",
      "Architectural boxy cut with wide sleeves. Zero-pilling brushed interior.",
      "Hangzhou Partner Mill",
      "Hangzhou Shixiang Clothing Co., Ltd.",
      JSON.stringify([
        { name: "Washed Obsidian", hex: "#232325" },
        { name: "Warm Stone", hex: "#CFCBC2" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-boxy-hoodie.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      4.9,
      2,
      "HEAVYWEIGHT 450GSM",
      1,
    ],
    [
      "sage-pigment-oversize-tee",
      "PF-03",
      "Sage Pigment-Washed Oversize Tee",
      "men",
      "Oversize Tee",
      4450,
      5950,
      71.3,
      9.9,
      550,
      3322,
      "Made-in-China.com",
      "https://globalying.en.made-in-china.com/product/HuprCzNybQcL/China-Factory-Wholesale-Custom-Pigment-Washed-Frayed-Collar-Destroy-Top-Oversized-Cropped-Streetwear-Trendy-Brand-Men-s-T-Shirt.html",
      aliUrl("pigment washed oversized cropped streetwear cotton t-shirt"),
      "MOQ 1 pc (Direct Single-Piece Dropship Audited Factory)",
      "Heavyweight Garment-Dyed Tee Benchmark (Rs 5,950)",
      "10–15 Working Days",
      "Model is 5'11\" (180 cm) · 72 kg · wearing Size M",
      "Garment-dyed washed sage heavyweight cotton tee with subtle tonal embossed chest detailing and a soft vintage hand-feel right out of the package.",
      "260gsm Pigment-Dyed Cotton · Tonal Embossed Chest Motif",
      "Generous oversized cropped silhouette. Size down for a standard fit.",
      "Foshan Partner Mill",
      "Foshan Dingying Clothing Co., Ltd.",
      JSON.stringify([
        { name: "Washed Sage", hex: "#768173" },
        { name: "Chalk", hex: "#ECEAE4" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-oversize-tee.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      4.8,
      1,
      "LIMITED DROP",
      1,
    ],
    [
      "espresso-corduroy-shacket",
      "PF-04",
      "Espresso Wide-Wale Corduroy Shacket",
      "men",
      "Shacket",
      5950,
      9450,
      50.2,
      6.98,
      850,
      2804,
      "Made-in-China.com",
      "https://gdminyang.en.made-in-china.com/product/vLxUdNWCLkVz/China-Men-Corduroy-Button-Down-Shirt-Jacket-Multi-Pockets-Casual-Overshirt-Ready-Stock.html",
      aliUrl("men corduroy button down overshirt shacket multi pocket brown"),
      "Ready Stock Audited Factory (52.9% Margin Hero)",
      "Corduroy Utility Shacket Benchmark (Rs 9,450)",
      "10–15 Working Days",
      "Model is 6'0\" (183 cm) · 74 kg · wearing Size L",
      "Our signature autumn-winter layering piece. Heavy wide-wale espresso cotton corduroy overshirt finished with twin chest utility pockets and tortoiseshell horn-style buttons.",
      "Heavy Wide-Wale Cotton Corduroy · Twin Chest Utility Pockets",
      "Structured overshirt cut designed to wear open over tees or fine knits.",
      "Guangdong Partner Mill",
      "Guangdong Mingyang Garment Industry Co., Ltd.",
      JSON.stringify([
        { name: "Espresso Brown", hex: "#3A271F" },
        { name: "Warm Khaki", hex: "#9E8D78" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-corduroy-shacket.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      5.0,
      1,
      "BESTSELLER",
      1,
    ],
    [
      "indigo-cropped-denim-jacket",
      "PF-05",
      "Indigo Cropped Washed Denim Jacket",
      "men",
      "Denim Jacket",
      6850,
      9950,
      97.2,
      13.5,
      950,
      4730,
      "Made-in-China.com",
      "https://zhuoxinjean.en.made-in-china.com/product/arzYSpmUtJRQ/China-Loose-Cropped-Green-Washed-Denim-Jacket.html",
      aliUrl("vintage washed cropped boxy denim trucker jacket men"),
      "Sample $20 / Single-pc via CJ Sourcing Request",
      "Cropped Denim Jacket Benchmark (Rs 9,950)",
      "10–16 Working Days",
      "Model is 6'0\" (183 cm) · 76 kg · wearing Size L",
      "Structured 13.5oz enzyme-washed indigo denim jacket cut to a contemporary cropped boxy length with antique matte zinc shanks and twin deep internal pockets.",
      "13.5oz 100% Cotton Denim · Enzyme Stone Wash · Matte Zinc Hardware",
      "Boxy cropped trucker silhouette — layers cleanly over hoodies.",
      "Foshan Denim Works",
      "Foshan Shunde Zhuoxin Clothing Co., Ltd.",
      JSON.stringify([
        { name: "Vintage Indigo", hex: "#354961" },
        { name: "Washed Charcoal", hex: "#3B3C40" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-denim-jacket.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      4.9,
      1,
      "SIGNATURE EDIT",
      1,
    ],
    [
      "wide-leg-utility-cargo-trousers",
      "PF-06",
      "Matte Wide-Leg Utility Cargo Trousers",
      "unisex",
      "Cargo Pants",
      6450,
      9950,
      88.5,
      12.3,
      800,
      4244,
      "Made-in-China.com",
      "https://crownway.en.made-in-china.com/product/MmhpIWLGqxVk/China-Custom-Logo-Printed-Streetwear-Cotton-Elastic-Outdoor-Cargo-Pants-Wide-Leg-Loose-Work-Pants-Trousers-for-Men.html",
      aliUrl("wide leg matte black cotton twill cargo pants minimalist"),
      "MOQ 2 pcs (16-Yr 5.0/5 Supplier — Dropship Ready)",
      "Wide-Leg Cargo Trousers Benchmark (Rs 9,950)",
      "10–15 Working Days",
      "Model is 5'11\" (180 cm) · 32\" waist · wearing Size M",
      "Architectural wide-leg silhouette crafted in 310gsm matte obsidian cotton twill with tailored front pleats and sleek concealed-flap side utility pockets.",
      "310gsm Matte Cotton Twill · Tailored Front Pleat · YKK Metal Zip",
      "Relaxed wide-leg drape with internal waist cinch.",
      "Xiamen Tailoring Hub",
      "Xiamen Crownway Apparel Co., Ltd.",
      JSON.stringify([
        { name: "Matte Obsidian", hex: "#161618" },
        { name: "Sandstone", hex: "#B9B0A0" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-cargo-pants.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      4.8,
      2,
      "ARCHIVE FIT",
      1,
    ],
    [
      "taupe-pleated-wide-trousers",
      "PF-07",
      "Taupe Double-Pleated Wide Trousers",
      "women",
      "Trousers",
      6450,
      10950,
      86.0,
      11.95,
      750,
      4096,
      "Made-in-China.com",
      "https://tingluclothing.en.made-in-china.com/product/IRmUiSGDVxrO/China-Custom-High-Waist-Pleated-Wide-Leg-Trousers-Women-Single-Button-Solid-Color-Office-Palazzo-Pants.html",
      aliUrl("high waist double pleated wide leg tailored trousers taupe"),
      "Audited Dongguan Factory / 1-pc via CJ Sourcing",
      "Tailored Pleated Wide Trousers Benchmark (Rs 10,950)",
      "10–15 Working Days",
      "Model is 5'7\" (170 cm) · 27\" waist · wearing Size S",
      "High-waist double-pleated tailored wide trousers in fluid stone-taupe suiting twill. Delivers a crisp runway-ready drape from studio mornings to evening dinners.",
      "Fluid Suiting Twill · Double Front Pleats · Concealed Hook Closure",
      "High-waisted tailored wide leg with clean full-length break.",
      "Dongguan Atelier",
      "Dongguan Tinglu Apparel Co., Ltd.",
      JSON.stringify([
        { name: "Stone Taupe", hex: "#9E9589" },
        { name: "Obsidian Black", hex: "#171717" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-pleated-trousers.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      4.9,
      1,
      "WOMEN'S EDIT",
      1,
    ],
    [
      "ecru-fisherman-knit-sweater",
      "PF-08",
      "Ecru Fisherman-Rib Knit Sweater",
      "women",
      "Knitwear",
      6750,
      9950,
      93.6,
      13.0,
      850,
      4490,
      "Made-in-China.com",
      "https://xinlianhai.en.made-in-china.com/product/QROpuGUKuErV/China-Women-s-100-Cotton-Fisherman-Cable-Knit-Crewneck-Regular-Fit-Ribbed-Trim-Pullover-Sweater-for-Fall.html",
      aliUrl("women 100 cotton fisherman rib crewneck knit sweater cream"),
      "Export Cotton Knit Mill / 1-pc via AliExpress/CJ",
      "Chunky Fisherman Knit Benchmark (Rs 9,950)",
      "10–16 Working Days",
      "Model is 5'7\" (170 cm) · wearing Size S",
      "Sculptural 100% combed cotton fisherman-rib crewneck jumper in warm ecru. Breathable natural warmth for chilly winter evenings with zero synthetic static.",
      "7-Gauge 100% Combed Cotton Rib Knit · Linked Shoulders",
      "Relaxed drop-shoulder drape designed to pair cleanly with pleated trousers.",
      "Export Knit Mill",
      "Asialink International (HK) Limited",
      JSON.stringify([
        { name: "Warm Ecru", hex: "#EAE4D7" },
        { name: "Espresso", hex: "#3A2F2A" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-knit-sweater.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      5.0,
      1,
      "100% COTTON",
      1,
    ],
    [
      "noir-open-collar-resort-polo",
      "PF-09",
      "Noir Open-Collar Knit Resort Polo",
      "men",
      "Polo",
      4650,
      6450,
      64.0,
      8.9,
      650,
      3142,
      "Made-in-China.com",
      "https://hongfansweater.en.made-in-china.com/product/wUAYyRjClNku/China-Summer-Striped-Knit-Polo-Shirt-Short-Sleeve-V-Neck-Loose-American-Style-Men-s-Wear.html",
      aliUrl("men open collar textured knit resort polo shirt black"),
      "Audited Shantou Knit Mill / 1-pc via AliExpress/CJ",
      "Knitted Resort Polo Benchmark (Rs 6,450)",
      "10–14 Working Days",
      "Model is 5'11\" (180 cm) · 73 kg · wearing Size M",
      "Minimalist open-collar johnny-neck polo knitted in breathable waffle-textured matte black cotton. Effortlessly transitions from campus days to dinner plans.",
      "240gsm Textured Flat-Knit Cotton · Open Johnny Collar",
      "Clean straight tailored cut. True to size.",
      "Shantou Knit Studio",
      "Shantou Hongfan Apparel Co., Ltd.",
      JSON.stringify([
        { name: "Noir", hex: "#141414" },
        { name: "Ivory", hex: "#F0EDE6" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-relaxed-polo.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 50 }),
      4.8,
      1,
      "NEW IN",
      1,
    ],
    [
      "obsidian-commuter-tote-bag",
      "PF-10",
      "Obsidian Pebbled Commuter Tote Bag",
      "women",
      "Bag",
      6250,
      11950,
      54.0,
      7.5,
      900,
      3000,
      "Made-in-China.com",
      "https://hopesbag.en.made-in-china.com/product/ZpRUDHnCqQYz/China-Minimalist-Smooth-Leather-Ladies-Tote-Shoulder-Bag-with-Gourd-Metal-Logo-Decoration.html",
      aliUrl("minimalist black pebbled leather vertical tote crossbody bag"),
      "Guangzhou Leather Factory (52% Margin Hero)",
      "Structured Commuter Tote Benchmark (Rs 11,950)",
      "10–16 Working Days",
      "Dimensions: 31 cm H × 26 cm W × 11 cm D · Fits 13\" sleeve / iPad",
      "Structured architectural vertical tote in matte pebbled grain leatherette with a detachable crossbody strap and brushed silver hardware. Clean zero-clutter silhouette built for daily carry.",
      "Matte Pebbled Grain Leatherette · Detachable Strap · Brushed Hardware",
      "31cm H × 26cm W × 11cm D. Comfortable top handle + adjustable crossbody strap.",
      "Guangzhou Leather Studio",
      "Guangzhou Hope's Leather Products Co., Ltd.",
      JSON.stringify([
        { name: "Matte Black", hex: "#151515" },
        { name: "Dark Chocolate", hex: "#3B2820" },
      ]),
      JSON.stringify(["OS"]),
      JSON.stringify(["/images/prod-minimal-tote.jpg"]),
      JSON.stringify({ OS: 50 }),
      4.9,
      1,
      "DAILY ICON",
      1,
    ],
    [
      "monolith-chunky-penny-loafers",
      "PF-11",
      "Monolith Chunky Leather Penny Loafers",
      "unisex",
      "Footwear",
      6450,
      11950,
      54.0,
      7.5,
      1050,
      3150,
      "Made-in-China.com",
      "https://cenki-shoe.en.made-in-china.com/product/NuCrsWZAExVz/China-Wholesale-Chunky-Sole-Penny-Style-Modern-Casual-Lightweight-Durable-Comfort-Classic-Loafers.html",
      aliUrl("chunky sole minimalist black leather penny loafers"),
      "Quanzhou Footwear Hub (51% Margin Hero)",
      "Chunky Penny Loafers Benchmark (Rs 11,950)",
      "10–16 Working Days",
      "True to EU sizing (EU 40–44) · Check cm foot length in Size Guide",
      "Our defining minimalist footwear silhouette. Smooth matte-black penny strap upper paired with an ultra-light architectural lug sole and cushioned all-day footbed.",
      "Smooth Matte Leatherette Upper · Lightweight EVA Lug Sole · Cushioned Insole",
      "True to EU sizing (EU 40–44). Size up if between sizes.",
      "Quanzhou Footwear Workshop",
      "Quanzhou Jinjiang Cenki Imp & Exp Co., Ltd.",
      JSON.stringify([
        { name: "Matte Black", hex: "#141414" },
      ]),
      JSON.stringify(["EU 40", "EU 41", "EU 42", "EU 43", "EU 44"]),
      JSON.stringify(["/images/prod-penny-loafers.jpg"]),
      JSON.stringify({ "EU 40": 30, "EU 41": 30, "EU 42": 40, "EU 43": 40, "EU 44": 25 }),
      5.0,
      1,
      "CULT FAVORITE",
      1,
    ],
    [
      "monolith-brushed-twill-cap",
      "PF-12",
      "Monolith Washed Twill 6-Panel Cap",
      "unisex",
      "Cap",
      1650,
      2450,
      7.1,
      0.99,
      550,
      827,
      "Made-in-China.com",
      "https://bath-towel.en.made-in-china.com/product/GUPpVjYrImRB/China-Black-Blank-Structured-Six-Panel-Baseball-Cap-in-Washed-Twill-Cotton.html",
      aliUrl("blank structured six panel washed cotton twill cap black cream"),
      "Audited 7-yr Tianjin Export Supplier (50% Margin)",
      "Structured Twill Cap Benchmark (Rs 2,450)",
      "10–14 Working Days",
      "One Size Adjustable (55–61 cm) · Brushed Nickel Slide Buckle",
      "Clean two-tone structured 6-panel cap in brushed obsidian and warm cream cotton twill with tonal stitching and a brushed-nickel adjuster strap.",
      "100% Washed Cotton Twill · 6-Panel Crown · Brushed Metal Buckle",
      "One size fits all (55–61 cm adjustable).",
      "Export Trim Studio",
      "Con-Star (Tianjin) International Trading Ltd.",
      JSON.stringify([
        { name: "Obsidian / Cream", hex: "#1D1D1D" },
        { name: "Stone", hex: "#C8C2B5" },
      ]),
      JSON.stringify(["OS"]),
      JSON.stringify(["/images/prod-trucker-cap.jpg"]),
      JSON.stringify({ OS: 80 }),
      4.8,
      1,
      "ESSENTIAL",
      1,
    ],
    [
      "ivory-belted-wool-trench-coat",
      "PF-13",
      "Ivory Belted Wool-Blend Trench Coat",
      "women",
      "Outerwear",
      11950,
      19950,
      140.4,
      19.5,
      1250,
      6710,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Women_Wool_Trench_Coat.html",
      aliUrl("women ivory oatmeal double breasted wool blend belted long trench coat minimalist"),
      "Audited Hangzhou Outerwear Mill (43.8% Margin)",
      "Women's Tailored Long Trench Coat Benchmark (Rs 19,950)",
      "10–15 Working Days",
      "Model is 5'7\" (170 cm) · wearing Size S",
      "Our flagship women's winter statement. Double-breasted architectural long overcoat milled from brushed wool-blend felt in warm ivory with a tailored waist tie belt and full satin lining.",
      "Heavy Wool-Blend Felt (620gsm) · Full Satin Lining · Horn-Tone Buttons",
      "Relaxed tailored longline cut designed to layer cleanly over chunky knits.",
      "Hangzhou Coat Atelier",
      "Hangzhou Silk & Wool Outerwear Co.",
      JSON.stringify([
        { name: "Warm Ivory", hex: "#EAE5DA" },
        { name: "Camel", hex: "#B89A78" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-trench.jpg"]),
      JSON.stringify({ S: 40, M: 40, L: 35, XL: 25 }),
      5.0,
      1,
      "SIGNATURE LUXURY",
      1,
    ],
    [
      "espresso-structured-tailored-blazer",
      "PF-14",
      "Espresso Structured Tailored Blazer",
      "women",
      "Outerwear",
      8450,
      13950,
      104.4,
      14.5,
      950,
      5010,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Women_Oversized_Blazer.html",
      aliUrl("women relaxed single breasted tailored blazer dark brown espresso minimalist"),
      "Audited Guangzhou Tailoring House (40.7% Margin)",
      "Women's Tailored Blazer Benchmark (Rs 13,950)",
      "10–15 Working Days",
      "Model is 5'7\" (170 cm) · wearing Size S",
      "Sharp architectural single-breasted blazer in rich espresso suiting twill with lightly structured shoulders, welt pockets, and breathable viscose-blend lining.",
      "320gsm Structured Suiting Twill · Full Lining · Single-Button Closure",
      "Relaxed contemporary drape. True to size.",
      "Guangzhou Suiting Mill",
      "Guangzhou Linx Tailored Studio",
      JSON.stringify([
        { name: "Espresso Brown", hex: "#3B2821" },
        { name: "Obsidian Black", hex: "#161616" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-blazer.jpg"]),
      JSON.stringify({ S: 40, M: 40, L: 35, XL: 25 }),
      4.9,
      1,
      "TAILORED EDIT",
      1,
    ],
    [
      "sand-fine-rib-knit-cardigan",
      "PF-15",
      "Sand Fine-Rib Cashmere-Touch Cardigan",
      "women",
      "Knitwear",
      5950,
      9450,
      73.4,
      10.2,
      750,
      3606,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Women_Cashmere_Cardigan.html",
      aliUrl("women minimalist fine rib v neck knit cardigan sand beige soft"),
      "Audited Dongguan Knitwear Studio (39.4% Margin)",
      "Women's Ribbed Cardigan Benchmark (Rs 9,450)",
      "10–15 Working Days",
      "Model is 5'7\" (170 cm) · wearing Size S",
      "Refined V-neck fine-ribbed cardigan spun in an ultra-soft cashmere-touch combed yarn with tonal matte buttons. Built for effortless layering across crisp winter days.",
      "Fine-Gauge Cashmere-Touch Knit · Tonal Matte Buttons · Soft Rib Hem",
      "Relaxed feminine cut that sits cleanly at the hip.",
      "Dongguan Knit Studio",
      "Dongguan Shenghua Knitwear Co.",
      JSON.stringify([
        { name: "Warm Sand", hex: "#D6CBB8" },
        { name: "Charcoal", hex: "#353538" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-cardigan.jpg"]),
      JSON.stringify({ S: 45, M: 45, L: 35, XL: 25 }),
      4.9,
      1,
      "WOMEN'S EDIT",
      1,
    ],
    [
      "charcoal-oversized-suedette-shacket",
      "PF-16",
      "Charcoal Oversized Suedette Shacket",
      "women",
      "Shacket",
      6950,
      10950,
      85.0,
      11.8,
      850,
      4154,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Women_Suede_Shacket.html",
      aliUrl("women oversized matte charcoal faux suede shacket overshirt jacket minimalist"),
      "Audited Guangdong Outerwear Mill (40.2% Margin)",
      "Women's Suedette Soft Shacket Benchmark (Rs 10,950)",
      "10–15 Working Days",
      "Model is 5'7\" (170 cm) · wearing Size S",
      "Velvety matte charcoal faux-suede overshirt cut in a clean boxy drop-shoulder silhouette with concealed side welt pockets and matte snap hardware.",
      "Heavy Brushed Matte Suedette · Structured Collar · Matte Snap Closures",
      "Generous contemporary overshirt fit.",
      "Guangdong Mill",
      "Guangdong Mingyang Garment Industry Co., Ltd.",
      JSON.stringify([
        { name: "Matte Charcoal", hex: "#38393D" },
        { name: "Warm Taupe", hex: "#A89B8C" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-suede-shacket.jpg"]),
      JSON.stringify({ S: 45, M: 45, L: 35, XL: 25 }),
      4.9,
      1,
      "LIMITED DROP",
      1,
    ],
    [
      "champagne-belted-midi-shirt-dress",
      "PF-17",
      "Champagne Belted Minimalist Shirt Dress",
      "women",
      "Dress",
      7450,
      11950,
      90.0,
      12.5,
      800,
      4300,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Women_Minimalist_Midi_Shirt_Dress.html",
      aliUrl("women minimalist matte champagne belted long sleeve midi shirt dress"),
      "Audited Shenzhen Dress Atelier (42.3% Margin)",
      "Women's Tailored Midi Shirt Dress Benchmark (Rs 11,950)",
      "10–15 Working Days",
      "Model is 5'7\" (170 cm) · wearing Size S",
      "Fluid matte champagne-stone long-sleeve midi shirt dress featuring a concealed button placket, crisp French cuffs, and a self-fabric waist belt for effortless quiet luxury.",
      "Fluid Matte Satin-Crepe Drape · Concealed Placket · Detachable Belt",
      "Midi length with adjustable belted waist. True to size.",
      "Shenzhen Dress Studio",
      "Shenzhen Yilan Minimalist Apparel Co.",
      JSON.stringify([
        { name: "Warm Champagne", hex: "#DED4C4" },
        { name: "Obsidian Black", hex: "#171717" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-women-shirt-dress.jpg"]),
      JSON.stringify({ S: 40, M: 40, L: 35, XL: 25 }),
      5.0,
      1,
      "EVENING EDIT",
      1,
    ],
    [
      "ecru-vertical-weave-linen-shirt",
      "PF-18",
      "Ecru Vertical-Weave Camp Collar Shirt",
      "men",
      "Shirt",
      4950,
      7950,
      61.2,
      8.5,
      650,
      3030,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Men_Textured_Linen_Camp_Collar_Shirt.html",
      aliUrl("men ecru off white textured vertical stripe linen cotton camp collar resort shirt"),
      "Paragon Falcon Signature Collar Edit (38.8% Margin)",
      "Men's Textured Resort Shirt Benchmark (Rs 7,950)",
      "10–14 Working Days",
      "Model is 6'0\" (183 cm) · 74 kg · wearing Size L",
      "Our signature Paragon Falcon textured resort shirt. Woven in breathable ecru vertical-stripe linen-cotton with an open Cuban camp collar and crisp matte black woven collar tag.",
      "Breathable Vertical-Weave Linen-Cotton Blend · Cuban Camp Collar",
      "Relaxed tailored resort fit. True to size.",
      "Guangzhou Linen Mill",
      "Guangzhou Yunshan Apparel Co.",
      JSON.stringify([
        { name: "Warm Ecru", hex: "#EFEBE0" },
        { name: "Obsidian", hex: "#1A1A1A" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-linen-shirt.jpg"]),
      JSON.stringify({ S: 50, M: 50, L: 50, XL: 40 }),
      5.0,
      1,
      "BRAND SIGNATURE",
      1,
    ],
    [
      "slate-wool-tailored-overcoat",
      "PF-19",
      "Slate Wool-Blend Tailored Overcoat",
      "men",
      "Outerwear",
      11450,
      18950,
      136.8,
      19.0,
      1250,
      6570,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Men_Wool_Overcoat.html",
      aliUrl("men minimalist dark charcoal slate single breasted wool blend long overcoat"),
      "Audited Hangzhou Tailoring Mill (42.6% Margin)",
      "Men's Tailored Long Wool Overcoat Benchmark (Rs 18,950)",
      "10–15 Working Days",
      "Model is 6'1\" (185 cm) · 76 kg · wearing Size L",
      "Architectural single-breasted long overcoat crafted in brushed dark charcoal-slate wool blend with notched lapels, horn-tone buttons, and smooth inner lining.",
      "Heavy 600gsm Brushed Wool-Blend · Structured Notched Lapel · Full Lining",
      "Clean tailored fit designed to layer over knitwear or blazers.",
      "Hangzhou Coat Atelier",
      "Hangzhou Silk & Wool Outerwear Co.",
      JSON.stringify([
        { name: "Charcoal Slate", hex: "#2E3035" },
        { name: "Espresso", hex: "#382923" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-overcoat.jpg"]),
      JSON.stringify({ S: 35, M: 40, L: 40, XL: 30 }),
      5.0,
      1,
      "SIGNATURE LUXURY",
      1,
    ],
    [
      "camel-suede-harrington-bomber",
      "PF-20",
      "Camel Suede-Touch Harrington Bomber",
      "men",
      "Outerwear",
      8950,
      14950,
      109.4,
      15.2,
      950,
      5206,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Men_Suede_Bomber_Jacket.html",
      aliUrl("men minimalist camel tan faux suede cropped zip harrington bomber jacket"),
      "Audited Guangdong Outerwear Mill (41.8% Margin)",
      "Men's Suede Bomber Jacket Benchmark (Rs 14,950)",
      "10–15 Working Days",
      "Model is 6'0\" (183 cm) · 74 kg · wearing Size L",
      "Quiet-luxury matte camel faux-suede cropped bomber finished with a smooth brushed-metal zipper, clean pointed collar, and structured tonal rib-knit cuffs and hem.",
      "Heavy Brushed Matte Faux Suede · Brushed Metal Zip · Full Lining",
      "Slightly cropped boxy bomber silhouette.",
      "Guangdong Outerwear Mill",
      "Guangdong Mingyang Garment Industry Co., Ltd.",
      JSON.stringify([
        { name: "Matte Camel", hex: "#B9946A" },
        { name: "Dark Espresso", hex: "#3B2922" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-suede-bomber.jpg"]),
      JSON.stringify({ S: 40, M: 45, L: 45, XL: 30 }),
      4.9,
      1,
      "BESTSELLER",
      1,
    ],
    [
      "stone-half-zip-heavy-knit-pullover",
      "PF-21",
      "Stone Half-Zip Heavy Knit Pullover",
      "men",
      "Knitwear",
      6450,
      9950,
      82.1,
      11.4,
      850,
      4042,
      "Made-in-China.com",
      "https://www.made-in-china.com/products-search/hot-china-products/Men_Half_Zip_Knit_Sweater.html",
      aliUrl("men heavyweight ribbed half zip funnel neck knit pullover sweater beige stone"),
      "Audited Shantou Heavy Knit Mill (37.3% Margin)",
      "Men's Half-Zip Knit Pullover Benchmark (Rs 9,950)",
      "10–15 Working Days",
      "Model is 6'0\" (183 cm) · 75 kg · wearing Size L",
      "Substantial ribbed funnel-neck half-zip sweater in warm stone cotton-blend yarn with a sleek brushed-silver pull tab. Elevated everyday warmth for winter.",
      "400gsm Structured Rib-Knit Cotton Blend · Brushed Metal Half-Zip",
      "Clean relaxed straight fit. True to size.",
      "Shantou Knit Studio",
      "Shantou Hongfan Apparel Co., Ltd.",
      JSON.stringify([
        { name: "Warm Stone", hex: "#D4CCC0" },
        { name: "Charcoal", hex: "#2F3033" },
      ]),
      JSON.stringify(["S", "M", "L", "XL"]),
      JSON.stringify(["/images/prod-men-halfzip.jpg"]),
      JSON.stringify({ S: 45, M: 45, L: 45, XL: 35 }),
      4.9,
      1,
      "WINTER EDIT",
      1,
    ],
  ];

  for (const p of seedProducts) {
    insertProduct.run(...p);
  }

  // Seed 100% Independent Verified Customer Reviews (Zero Competitor Mentions)
  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, customer_name, city, rating, verified_size, comment)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const seedReviews = [
    [1, "Hamza Tariq", "Karachi", 5, "L", "Collar thickness and 240gsm weight feel way better than Rs 4,000 mall tees. Fit is spot-on for 6'0\"."],
    [1, "Zainab Ahmed", "Lahore", 5, "M", "Love the boxy architectural drape and matte black woven label. Arrived in Gulberg with live tracking."],
    [2, "Bilal Mansoor", "Islamabad", 5, "L", "450gsm fleece is genuinely heavy for Islamabad nights. Structured hood stands upright cleanly."],
    [2, "Areeba Khalid", "Lahore", 5, "S", "Zero drawstrings makes it look super clean and tailored. Easily my favorite winter hoodie."],
    [3, "Saad Qureshi", "Karachi", 5, "M", "Pigment-washed sage color looks subtle and expensive in daylight."],
    [4, "Usman Farooq", "Islamabad", 5, "L", "Heavy wide-wale corduroy feels like a Rs 10,000 mall jacket — got it for Rs 5,950 with clean stitching."],
    [5, "Hassan Raza", "Lahore", 5, "L", "Cropped boxy denim fit sits perfectly over heavyweight tees and hoodies."],
    [6, "Danyal Raza", "Faisalabad", 5, "M", "Matte black twill hangs cleanly over chunky footwear without feeling bulky."],
    [6, "Maham Siddiqui", "Karachi", 5, "S", "Tailored cargo pockets without sloppy bagginess. WhatsApp concierge helped me pick size S accurately."],
    [7, "Hira Naveed", "Lahore", 5, "S", "Double front pleats drape beautifully. Finally wide trousers that fit accurately using the cm chart."],
    [8, "Sana Kamran", "Islamabad", 5, "M", "100% cotton fisherman rib — warm without synthetic static or itch."],
    [9, "Taimoor Ali", "Karachi", 5, "M", "Waffle knit open collar feels refined for campus and evening dinners."],
    [10, "Aiman Shah", "Karachi", 5, "OS", "Fits my iPad and daily essentials cleanly. Saved almost Rs 5,500 compared to mall totes."],
    [11, "Fahad Mirza", "Lahore", 5, "EU 42", "Chunky lug sole is surprisingly lightweight and comfortable right out of the box."],
    [12, "Omar Cheema", "Multan", 5, "OS", "Clean minimalist two-tone twill cap. Crown shape sits sharply."],
    [13, "Mahnoor Tariq", "Islamabad", 5, "S", "This ivory wool-blend trench looks like a Rs 25,000 European coat. Heavy drape and clean satin lining."],
    [14, "Anum Siddiqui", "Karachi", 5, "M", "Structured shoulders without looking stiff. Perfect espresso tone for office and dinners."],
    [15, "Noor Fatima", "Lahore", 5, "S", "So soft against the skin with zero pilling. Sand color pairs effortlessly with dark trousers."],
    [16, "Zoya Khan", "Islamabad", 5, "M", "Matte charcoal suedette feels super plush and weighty — easily my favorite layering piece."],
    [17, "Sadia Rehman", "Karachi", 5, "S", "The matte champagne crepe drape is gorgeous and modest. Fits true to size using the cm guide."],
    [18, "Danish Iqbal", "Karachi", 5, "L", "Love the vertical-weave linen texture and the matte black Paragon Falcon neck label — pure luxury."],
    [19, "Shahzaib Ali", "Islamabad", 5, "L", "Wore this slate overcoat in F-6 at night — sharp tailoring and genuinely heavyweight."],
    [20, "Kamran Malik", "Lahore", 5, "L", "Matte camel suede bomber looks straight out of Massimo Dutti for half the mall price."],
    [21, "Adnan Qureshi", "Lahore", 5, "M", "Heavyweight half-zip rib knit keeps its collar shape upright all day."],
  ];
  for (const r of seedReviews) {
    insertReview.run(...r);
  }

  // Seed Live Dropshipping Orders (PF-2026-1001..1005)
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
      "PF-2026-1001",
      "Hamza Tariq",
      "0300-4192831",
      "hamza.tariq@iba.edu.pk",
      "Karachi",
      "House 42-B, Street 9, DHA Phase 6, Karachi 75500",
      "jazzcash",
      "JC-88412093",
      5950,
      null,
      0,
      0,
      5950,
      2804,
      3146,
      "SpeedAF / PostEx Direct",
      "CN-MIC-882410",
      "YANWEN-PK994128CN",
      "delivered",
      JSON.stringify([
        {
          productId: 4,
          sku: "PF-04",
          slug: "espresso-corduroy-shacket",
          name: "Espresso Wide-Wale Corduroy Shacket",
          image: "/images/prod-corduroy-shacket.jpg",
          size: "L",
          color: "Espresso Brown",
          qty: 1,
          unitPricePkr: 5950,
          landedCostPkr: 2804,
          sourceUrl: "https://gdminyang.en.made-in-china.com/product/vLxUdNWCLkVz/China-Men-Corduroy-Button-Down-Shirt-Jacket-Multi-Pockets-Casual-Overshirt-Ready-Stock.html",
          dropshipSearchUrl: aliUrl("men corduroy button down overshirt shacket multi pocket brown"),
          supplierName: "Guangdong Mingyang Garment Industry Co., Ltd.",
        },
      ] satisfies OrderItem[]),
      "Call on arrival at gate",
      "2026-12-08 14:22:00",
    ],
    [
      "PF-2026-1002",
      "Areeba Khalid",
      "0321-8891244",
      "areeba.k@lums.edu.pk",
      "Lahore",
      "18-K, Gulberg III, Lahore 54660",
      "easypaisa",
      "EP-55192044",
      6250,
      null,
      0,
      0,
      6250,
      3000,
      3250,
      "SpeedAF / PostEx Express",
      "CN-CJ-773192",
      "SPEEDAF-PK772310",
      "shipped_china",
      JSON.stringify([
        {
          productId: 10,
          sku: "PF-10",
          slug: "obsidian-commuter-tote-bag",
          name: "Obsidian Pebbled Commuter Tote Bag",
          image: "/images/prod-minimal-tote.jpg",
          size: "OS",
          color: "Matte Black",
          qty: 1,
          unitPricePkr: 6250,
          landedCostPkr: 3000,
          sourceUrl: "https://hopesbag.en.made-in-china.com/product/ZpRUDHnCqQYz/China-Minimalist-Smooth-Leather-Ladies-Tote-Shoulder-Bag-with-Gourd-Metal-Logo-Decoration.html",
          dropshipSearchUrl: aliUrl("minimalist black pebbled leather vertical tote crossbody bag"),
          supplierName: "Guangzhou Hope's Leather Products Co., Ltd.",
        },
      ] satisfies OrderItem[]),
      "Prepaid verified via EasyPaisa",
      "2026-12-09 18:10:00",
    ],
    [
      "PF-2026-1003",
      "Bilal Mansoor",
      "0333-5120987",
      "bilal.m@nust.edu.pk",
      "Islamabad",
      "House 11, Street 24, Sector F-7/2, Islamabad 44000",
      "bank_transfer",
      "MEZN-9920181",
      6450,
      null,
      0,
      0,
      6450,
      3150,
      3300,
      "Yanwen / TCS Express",
      "CN-CJ-801144",
      "CAINIAO-PK441098",
      "ordered_china",
      JSON.stringify([
        {
          productId: 11,
          sku: "PF-11",
          slug: "monolith-chunky-penny-loafers",
          name: "Monolith Chunky Leather Penny Loafers",
          image: "/images/prod-penny-loafers.jpg",
          size: "EU 43",
          color: "Matte Black",
          qty: 1,
          unitPricePkr: 6450,
          landedCostPkr: 3150,
          sourceUrl: "https://cenki-shoe.en.made-in-china.com/product/NuCrsWZAExVz/China-Wholesale-Chunky-Sole-Penny-Style-Modern-Casual-Lightweight-Durable-Comfort-Classic-Loafers.html",
          dropshipSearchUrl: aliUrl("chunky sole minimalist black leather penny loafers"),
          supplierName: "Quanzhou Jinjiang Cenki Imp & Exp Co., Ltd.",
        },
      ] satisfies OrderItem[]),
      "Evening delivery preferred",
      "2026-12-10 11:45:00",
    ],
    [
      "PF-2026-1004",
      "Danyal Raza",
      "0301-7652390",
      "danyal.raza@gmail.com",
      "Faisalabad",
      "210-B, Peoples Colony No. 1, Faisalabad 38000",
      "cod",
      null,
      6450,
      null,
      0,
      0,
      6450,
      4244,
      2206,
      "SpeedAF / PostEx",
      null,
      null,
      "confirmed",
      JSON.stringify([
        {
          productId: 6,
          sku: "PF-06",
          slug: "wide-leg-utility-cargo-trousers",
          name: "Matte Wide-Leg Utility Cargo Trousers",
          image: "/images/prod-cargo-pants.jpg",
          size: "M",
          color: "Matte Obsidian",
          qty: 1,
          unitPricePkr: 6450,
          landedCostPkr: 4244,
          sourceUrl: "https://crownway.en.made-in-china.com/product/MmhpIWLGqxVk/China-Custom-Logo-Printed-Streetwear-Cotton-Elastic-Outdoor-Cargo-Pants-Wide-Leg-Loose-Work-Pants-Trousers-for-Men.html",
          dropshipSearchUrl: aliUrl("wide leg matte black cotton twill cargo pants minimalist"),
          supplierName: "Xiamen Crownway Apparel Co., Ltd.",
        },
      ] satisfies OrderItem[]),
      "Ready to place order in China",
      "2026-12-11 09:30:00",
    ],
    [
      "PF-2026-1005",
      "Zainab Malik",
      "0345-2219833",
      "zainab.malik@fast.edu.pk",
      "Karachi",
      "Flat 502, Creek Vista Tower C, DHA Phase 8, Karachi 75500",
      "jazzcash",
      "JC-9930184",
      6450,
      null,
      0,
      0,
      6450,
      4096,
      2354,
      "SpeedAF / PostEx Direct",
      null,
      null,
      "pending",
      JSON.stringify([
        {
          productId: 7,
          sku: "PF-07",
          slug: "taupe-pleated-wide-trousers",
          name: "Taupe Double-Pleated Wide Trousers",
          image: "/images/prod-pleated-trousers.jpg",
          size: "S",
          color: "Stone Taupe",
          qty: 1,
          unitPricePkr: 6450,
          landedCostPkr: 4096,
          sourceUrl: "https://tingluclothing.en.made-in-china.com/product/IRmUiSGDVxrO/China-Custom-High-Waist-Pleated-Wide-Leg-Trousers-Women-Single-Button-Solid-Color-Office-Palazzo-Pants.html",
          dropshipSearchUrl: aliUrl("high waist double pleated wide leg tailored trousers taupe"),
          supplierName: "Dongguan Tinglu Apparel Co., Ltd.",
        },
      ] satisfies OrderItem[]),
      "Awaiting 1-click China fulfillment",
      "2026-12-12 09:15:00",
    ],
  ];

  for (const o of seedOrders) {
    insertOrder.run(...o);
  }

  // Seed Verified China Dropship Suppliers
  const insertSupplier = db.prepare(`
    INSERT INTO suppliers (
      name, city, specialty, platform, moq_pcs, unit_cost_cny_min,
      unit_cost_cny_max, lead_time_days, sample_status, contact_handle, rating, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedSuppliers = [
    [
      "Foshan Dingying Clothing Co., Ltd.",
      "Foshan",
      "Pigment-Washed Oversized Tees (MOQ 1 pc Direct Dropship)",
      "Made-in-China",
      1,
      50,
      72,
      10,
      "approved",
      "globalying.en.made-in-china.com (Audited, 5.0/5)",
      5.0,
      "Supports MOQ 1 pc direct dispatch via Platform Logistics.",
    ],
    [
      "Hangzhou Shixiang Clothing Co., Ltd.",
      "Hangzhou",
      "450gsm Boxy Pullover Hoodies (MOQ 2 pcs)",
      "Made-in-China",
      2,
      114,
      123,
      8,
      "approved",
      "kangfulei.en.made-in-china.com (5.0/5 · 106 reviews)",
      5.0,
      "Direct Pakistan shipping confirmed; 450gsm boxy cut.",
    ],
    [
      "Guangdong Mingyang Garment Industry",
      "Guangdong",
      "Wide-Wale Corduroy Shackets & Utility Overshirts (Ready Stock)",
      "Made-in-China",
      10,
      29,
      51,
      10,
      "approved",
      "gdminyang.en.made-in-china.com (Audited, 5.0/5)",
      5.0,
      "52.9% gross margin hero item.",
    ],
    [
      "Xiamen Crownway Apparel Co., Ltd.",
      "Xiamen",
      "Wide-Leg Matte Cotton Twill Cargo Trousers (MOQ 2 pcs)",
      "Made-in-China",
      2,
      80,
      89,
      12,
      "approved",
      "crownway.en.made-in-china.com (16 yrs · 5.0/5)",
      5.0,
      "Veteran 16-yr export factory accepting 2-pc dropship orders.",
    ],
    [
      "Guangzhou Hope's Leather & Quanzhou Cenki Footwear",
      "Guangzhou / Quanzhou",
      "Minimalist Pebbled Tote Bags & Chunky Leather Penny Loafers",
      "CJdropshipping",
      1,
      43,
      55,
      12,
      "sample_ordered",
      "hopesbag + cenki-shoe (Submit URL to CJ Sourcing Request for 1-pc fulfillment)",
      4.9,
      "Over 50% net margin per order.",
    ],
  ];

  for (const s of seedSuppliers) {
    insertSupplier.run(...s);
  }

  // Seed 90-Day Dropshipping Launch Roadmap
  const insertTask = db.prepare(`
    INSERT INTO roadmap_tasks (
      phase, week_label, title, description, category, status, due_day, owner_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedTasks = [
    ["Phase 1", "Week 1", "Finalize Paragon Falcon Brand Identity & Woven Label Specs", "Lock Falcon mark, black woven neck tags, rigid hangtags, frosted poly mailers & tissue seal.", "Branding", "done", 3, "Identity & packaging locked."],
    ["Phase 1", "Week 1", "Launch Paragon Falcon Storefront Live on Vercel", "Deploy public storefront with 12 sourced pieces, dual in/cm size guides & private /admin ops hub.", "Tech", "done", 7, "Live and public."],
    ["Phase 1", "Week 1–2", "Attach Neon/Supabase Cloud Postgres & SadaPay/Payoneer Card", "Add DATABASE_URL + RESEND_API_KEY in Vercel and activate USD card for China supplier orders.", "Finance", "in_progress", 10, "Ready in /admin/deploy."],
    ["Phase 2", "Week 2–3", "Submit Top 5 High-Margin URLs to CJdropshipping Sourcing", "Submit Corduroy Shacket, Commuter Tote, Penny Loafers & Pleated Trousers for 1-pc Pakistan shipping.", "Sourcing", "pending", 16, "Enables 1-click API order push."],
    ["Phase 2", "Week 2–3", "Order 3 Personal QC Samples & Woven Neck Tag Run", "Verify fabric weight, film Reels unboxing content, and test delivery timeline.", "Quality", "pending", 21, "Cost ~Rs 9,500 total."],
    ["Phase 3", "Month 1–2", "Launch Instagram Reels Ads Targeting KHI / LHE / ISB", "Run Rs 1,500/day Reels showcasing Corduroy Shacket, Commuter Tote & Penny Loafers.", "Marketing", "pending", 35, "Use PREPAID200 for prepaid conversions."],
    ["Phase 3", "Month 2", "Fulfill First 25 Customer Orders Directly From China", "Use hidden /admin/orders 1-Click Copy PK Address + China Supplier Link and log tracking codes.", "Fulfillment", "pending", 50, "Zero upfront inventory risk."],
    ["Phase 4", "Month 3+", "Transition Top 3 Winning SKUs to Local Karachi Micro-Stock", "Bulk-order 50 pcs of top sellers with stitched Paragon Falcon woven labels for 24-hr COD delivery.", "Scale", "pending", 90, "Unlocks 60%+ gross margins."],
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
    ["Inventory", "Upfront Stock Capital (ZERO — Pure Dropshipping Model)", 0, 0, 0, "paid", "Pay China suppliers only AFTER customers order on Paragon Falcon."],
    ["Samples", "3 Hero Sample Pieces + Custom Woven Labels / Hangtags", 18000, 11000, 0, "planned", "Corduroy Shacket, Commuter Tote, Penny Loafers + Falcon tags"],
    ["Tech", "Domain (paragonfalcon.pk/.com) + Vercel Hosting", 8000, 4500, 4500, "paid", "Custom Next.js storefront with zero monthly Shopify fees"],
    ["Marketing", "Month-1 Meta/Instagram Reels Ads (KHI/LHE/ISB)", 45000, 20000, 0, "planned", "Focus on 50%+ margin items (Shacket, Tote, Loafers)"],
    ["Operations", "USD Virtual Card Float (SadaPay/NayaPay/Payoneer)", 30000, 15000, 0, "planned", "Revolving balance to pay China suppliers immediately"],
  ];

  for (const b of seedBudget) {
    insertBudget.run(...b);
  }

  // Seed Discount Codes
  const insertDiscount = db.prepare(`
    INSERT INTO discount_codes (code, type, value, min_order_pkr, student_only, active, uses_count, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedDiscounts = [
    ["FALCON10", "percent", 10, 1500, 0, 1, 14, "10% off your first Paragon Falcon order"],
    ["STUDENT15", "percent", 15, 1500, 1, 1, 9, "15% off verified Pakistani university students"],
    ["WINTER15", "percent", 15, 5000, 0, 1, 6, "15% off winter orders above Rs 5,000"],
    ["PREPAID200", "fixed", 200, 2000, 0, 1, 8, "Rs 200 instant off on prepaid JazzCash / EasyPaisa / Bank Transfer"],
  ];

  for (const d of seedDiscounts) {
    insertDiscount.run(...d);
  }

  // Seed Landed Cost Scenarios
  const insertScenario = db.prepare(`
    INSERT INTO landed_cost_scenarios (
      name, product_name, qty, unit_price_cny, exchange_rate, shipping_mode,
      freight_pkr, customs_pct, packaging_pkr, selling_price_pkr, lama_price_pkr
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedScenarios = [
    ["Dropship Winner — Corduroy Shacket ($6.98)", "Espresso Wide-Wale Corduroy Shacket", 50, 50.2, 39.0, "air", 28000, 25, 45, 5950, 9450],
    ["Dropship Winner — Chunky Penny Loafers ($7.50)", "Monolith Chunky Leather Penny Loafers", 50, 54.0, 39.0, "air", 34000, 28, 60, 6450, 11950],
    ["Dropship Winner — Pebbled Commuter Tote ($7.50)", "Obsidian Pebbled Commuter Tote Bag", 50, 54.0, 39.0, "air", 30000, 25, 50, 6250, 11950],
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
    china_shipping_pkr: Number(row.china_shipping_pkr || 750),
    landed_cost_pkr: Number(row.landed_cost_pkr),
    source_platform: String(row.source_platform || "Made-in-China.com"),
    source_url: String(row.source_url || ""),
    dropship_search_url: String(row.dropship_search_url || ""),
    moq_note: String(row.moq_note || ""),
    lama_style_match: String(row.lama_style_match || ""),
    delivery_window: String(row.delivery_window || "10–15 Working Days"),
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
