/**
 * Internal admin-only constants (wholesale presets & sourcing hubs).
 * Kept completely separate from src/lib/constants.ts so they are never bundled
 * into public customer-facing pages.
 */

export const CHINA_HUBS = [
  {
    city: "Guangzhou Zhongda & Panyu",
    region: "Heavyweight Knit & Streetwear Hub",
    specialty: "280GSM Combed Cotton Boxy Tees, 440GSM Loopback Hoodies & Custom Woven Tags",
    hubRole: "Private-Label OEM Bulk Production (100–300 pcs/style)",
    avgLeadDays: "14–18 days bulk to Karachi",
    typicalUnitCny: "¥32 – ¥85 ($4.50–$11.80)",
  },
  {
    city: "Ningbo & Shaoxing",
    region: "Trousers & Linen Mill Belt",
    specialty: "Double-Pleated Wide Trousers, Relaxed Twill Cargos, Chinos & Linen Camp Shirts",
    hubRole: "Export-Grade Woven Bottoms & Tailoring Mills",
    avgLeadDays: "15–20 days bulk to Karachi",
    typicalUnitCny: "¥58 – ¥88 ($8.00–$12.20)",
  },
  {
    city: "Dongguan Dalang",
    region: "Fine Knitwear & Polo District",
    specialty: "Open-Knit Johnny Polos, Ribbed Quarter-Zips & Women's Fine Ribbed Cardigans",
    hubRole: "Automated Flat-Knit Sweater & Polo Factories",
    avgLeadDays: "14–18 days bulk to Karachi",
    typicalUnitCny: "¥52 – ¥76 ($7.20–$10.50)",
  },
  {
    city: "Karachi Local Fulfillment Hub",
    region: "Paragon Falcon Pick-Pack-Ship Center",
    specialty: "Steam-Press QC, Woven Label Verification, Frosted Zip-Lock Bags & PostEx/TCS Dispatch",
    hubRole: "Same-Day 4 PM Cut-Off Nationwide COD Fulfillment",
    avgLeadDays: "1–4 Days Nationwide COD",
    typicalUnitCny: "PKR 220–280/parcel COD",
  },
];

export const HS_CUSTOMS_PRESETS = [
  { label: "280GSM Heavyweight Boxy Tee (Bulk ¥34)", defaultCny: 34, customsPct: 24, sellingPkr: 2950, lamaPkr: 3950 },
  { label: "Double-Pleated Wide Trousers (Bulk ¥68)", defaultCny: 68, customsPct: 24, sellingPkr: 5450, lamaPkr: 6950 },
  { label: "Relaxed Twill Cargo Trousers (Bulk ¥72)", defaultCny: 72, customsPct: 24, sellingPkr: 5850, lamaPkr: 7450 },
  { label: "Textured Open-Knit Johnny Polo (Bulk ¥56)", defaultCny: 56, customsPct: 24, sellingPkr: 4450, lamaPkr: 5950 },
  { label: "440GSM Heavyweight Boxy Hoodie (Bulk ¥82)", defaultCny: 82, customsPct: 24, sellingPkr: 6450, lamaPkr: 8450 },
  { label: "Brushed Corduroy Utility Overshirt (Bulk ¥88)", defaultCny: 88, customsPct: 24, sellingPkr: 6950, lamaPkr: 9450 },
];
