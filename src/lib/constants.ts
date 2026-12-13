import type { CityInfo } from "./types";

export const USD_TO_PKR = 280;

export const BRAND = {
  name: "PARAGON FALCON",
  shortName: "Paragon Falcon",
  tagline: "Heavyweight Form. Everyday Precision.",
  subtitle:
    "Contemporary Pakistani high-street apparel — 280GSM boxy tees, double-pleated wide trousers, structured knit polos, and heavyweight hoodies finished with signature Paragon Falcon woven labels and dispatched nationwide in 2–4 days.",
  savingsClaim: "In Stock in Pakistan · 2–4 Day COD · 14-Day Easy Exchange",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923211754734",
  whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || "+92 321 1754734",
  instagramHandle: "@paragonfalcon.pk",
  instagramUrl: "https://instagram.com/paragonfalcon.pk",
  email: "care@paragonfalcon.pk",
  hubAddress: "Karachi Pick-Pack-Ship Hub · Nationwide Delivery Across Pakistan",
  freeShippingThreshold: 5000,
  standardShippingPkr: 250,
  prepaidDiscountPkr: 200,
  payments: {
    jazzcash: {
      title: "PARAGON FALCON PK",
      number: process.env.NEXT_PUBLIC_JAZZCASH_NUMBER || "0321-1754734",
      tillId: "Confirmed on WhatsApp",
    },
    easypaisa: {
      title: "PARAGON FALCON PK",
      number: process.env.NEXT_PUBLIC_EASYPAISA_NUMBER || "0321-1754734",
    },
    bank: {
      bankName: "Meezan Bank Limited",
      accountTitle: "PARAGON FALCON APPAREL",
      accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT || "Shared upon order confirmation",
      iban: process.env.NEXT_PUBLIC_BANK_IBAN || "Shared securely on WhatsApp",
      branch: "Karachi Main Hub",
    },
  },
} as const;

export const PAKISTAN_CITIES: CityInfo[] = [
  {
    name: "Karachi",
    demandIndex: 96,
    courier: "PostEx / Trax Same-Day Express",
    etaDays: "1–2 Working Days",
    sameDayEligible: true,
    codAvailable: true,
  },
  {
    name: "Lahore",
    demandIndex: 94,
    courier: "PostEx / TCS Express",
    etaDays: "2–3 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Islamabad",
    demandIndex: 90,
    courier: "PostEx / TCS Express",
    etaDays: "2–3 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Rawalpindi",
    demandIndex: 82,
    courier: "PostEx / TCS Express",
    etaDays: "2–3 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Faisalabad",
    demandIndex: 72,
    courier: "PostEx / Leopards COD",
    etaDays: "2–4 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Multan",
    demandIndex: 66,
    courier: "PostEx / Leopards COD",
    etaDays: "3–4 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Hyderabad",
    demandIndex: 64,
    courier: "PostEx / Trax COD",
    etaDays: "1–2 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Peshawar",
    demandIndex: 60,
    courier: "TCS / Leopards COD",
    etaDays: "3–4 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Sialkot",
    demandIndex: 58,
    courier: "PostEx / TCS COD",
    etaDays: "2–4 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Gujranwala",
    demandIndex: 54,
    courier: "PostEx / TCS COD",
    etaDays: "2–4 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Quetta",
    demandIndex: 44,
    courier: "TCS Priority COD",
    etaDays: "4–5 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
];

export const PAKISTAN_UNIVERSITIES = [
  "IBA / LUMS / FAST / NUST Community",
  "Karachi — Clifton / DHA / Gulshan",
  "Lahore — Gulberg / DHA / Johar Town",
  "Islamabad & Rawalpindi",
];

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
    region: "Architectural Trousers & Linen Mill Belt",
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

export interface SizeChartSpec {
  columns: string[];
  rowsInches: string[][];
  rowsCm: string[][];
  fitTip: string;
}

export const SIZE_CHARTS: Record<string, SizeChartSpec> = {
  tops: {
    columns: ["Size", "Chest", "Length", "Shoulder", "Height / Build Guide"],
    rowsInches: [
      ["S", "42.0\"", "27.0\"", "20.0\"", "5'4\"–5'8\" · 54–65 kg"],
      ["M", "44.0\"", "28.0\"", "21.0\"", "5'8\"–5'11\" · 66–76 kg"],
      ["L", "46.5\"", "29.0\"", "22.0\"", "5'11\"–6'1\" · 77–88 kg"],
      ["XL", "49.0\"", "30.0\"", "23.0\"", "6'1\"–6'4\" · 89–100 kg"],
    ],
    rowsCm: [
      ["S", "106.5 cm", "68.5 cm", "51.0 cm", "163–173 cm · 54–65 kg"],
      ["M", "112.0 cm", "71.0 cm", "53.5 cm", "173–180 cm · 66–76 kg"],
      ["L", "118.0 cm", "73.5 cm", "56.0 cm", "180–186 cm · 77–88 kg"],
      ["XL", "124.5 cm", "76.0 cm", "58.5 cm", "186–193 cm · 89–100 kg"],
    ],
    fitTip:
      "Paragon Falcon tees, polos, and hoodies feature a modern relaxed boxy drape. Take your usual size for the signature clean drop-shoulder silhouette, or size down one for a closer regular fit.",
  },
  bottoms: {
    columns: ["Size", "Waist", "Hip", "Outseam Length", "Leg Opening"],
    rowsInches: [
      ["S (28–30)", "30.0\"", "41.5\"", "40.5\"", "9.2\""],
      ["M (31–32)", "32.0\"", "43.5\"", "41.5\"", "9.6\""],
      ["L (33–34)", "34.0\"", "45.5\"", "42.5\"", "10.0\""],
      ["XL (35–36)", "36.0\"", "47.5\"", "43.0\"", "10.4\""],
    ],
    rowsCm: [
      ["S (28–30)", "76.0 cm", "105.5 cm", "103.0 cm", "23.5 cm"],
      ["M (31–32)", "81.5 cm", "110.5 cm", "105.5 cm", "24.5 cm"],
      ["L (33–34)", "86.5 cm", "115.5 cm", "108.0 cm", "25.5 cm"],
      ["XL (35–36)", "91.5 cm", "120.5 cm", "109.0 cm", "26.5 cm"],
    ],
    fitTip:
      "Relaxed wide-leg and straight-fit trousers sit cleanly at the natural waist with a tailored break over sneakers or loafers. Message us on WhatsApp (+92 321 1754734) if between waist sizes.",
  },
  accessories: {
    columns: ["Size", "Circumference", "Crown Depth", "Brim Length", "Closure"],
    rowsInches: [
      ["OS (Adjustable)", "21.6\"–24.0\"", "4.5\"", "2.8\"", "Matte Metal Strap Clasp"],
    ],
    rowsCm: [
      ["OS (Adjustable)", "55–61 cm", "11.5 cm", "7.0 cm", "Matte Metal Strap Clasp"],
    ],
    fitTip:
      "Unstructured 6-panel washed cotton twill cap with tonal embroidered Falcon icon and micro-adjustable rear strap.",
  },
};

export const HS_CUSTOMS_PRESETS = [
  { label: "280GSM Heavyweight Boxy Tee (Bulk ¥34)", defaultCny: 34, customsPct: 24, sellingPkr: 2950, lamaPkr: 3950 },
  { label: "Double-Pleated Wide Trousers (Bulk ¥68)", defaultCny: 68, customsPct: 24, sellingPkr: 5450, lamaPkr: 6950 },
  { label: "Relaxed Twill Cargo Trousers (Bulk ¥72)", defaultCny: 72, customsPct: 24, sellingPkr: 5850, lamaPkr: 7450 },
  { label: "Textured Open-Knit Johnny Polo (Bulk ¥56)", defaultCny: 56, customsPct: 24, sellingPkr: 4450, lamaPkr: 5950 },
  { label: "440GSM Heavyweight Boxy Hoodie (Bulk ¥82)", defaultCny: 82, customsPct: 24, sellingPkr: 6450, lamaPkr: 8450 },
  { label: "Brushed Corduroy Utility Overshirt (Bulk ¥88)", defaultCny: 88, customsPct: 24, sellingPkr: 6950, lamaPkr: 9450 },
];

export function formatPKR(amount: number): string {
  return `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatUSD(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function calcSavingsPct(price: number, benchmark: number): number {
  if (!benchmark || benchmark <= price) return 0;
  return Math.round(((benchmark - price) / benchmark) * 100);
}

export function calcMarginPct(sellingPkr: number, landedPkr: number): number {
  if (!sellingPkr || sellingPkr <= 0) return 0;
  return Math.round(((sellingPkr - landedPkr) / sellingPkr) * 1000) / 10;
}

export function buildWhatsAppUrl(message: string): string {
  if (!BRAND.whatsappNumber) return "";
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function getCityInfo(cityName: string): CityInfo {
  return (
    PAKISTAN_CITIES.find(
      (c) => c.name.toLowerCase() === cityName.trim().toLowerCase()
    ) ?? {
      name: cityName,
      demandIndex: 50,
      courier: "PostEx / TCS COD Express",
      etaDays: "3–4 Working Days",
      sameDayEligible: false,
      codAvailable: true,
    }
  );
}
