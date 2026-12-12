import type { CityInfo } from "./types";

export const USD_TO_PKR = 280;

export const BRAND = {
  name: "PARAGON FALCON",
  shortName: "Paragon Falcon",
  tagline: "Quiet Luxury. AI-Regulated.",
  subtitle:
    "Pakistan's first AI-regulated luxury maison — curating double-faced cashmere-wool tailoring, full-grain calfskin loafers & slides, 18K PVD architectural jewelry, and woven leather objects dispatched piece-by-piece with private concierge service.",
  savingsClaim: "Single-Piece Atelier Precision · Complimentary Insured Express",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || "On-Site AI Private Concierge",
  instagramHandle: "@paragonfalcon.pk",
  instagramUrl: "https://instagram.com/paragonfalcon.pk",
  email: "concierge@paragonfalcon.pk",
  hubAddress: "Private Salon, Clifton Block 4, Karachi · Lahore · Islamabad",
  freeShippingThreshold: 0,
  standardShippingPkr: 0,
  prepaidDiscountPkr: 0,
  payments: {
    jazzcash: {
      title: "PARAGON FALCON MAISON",
      number: process.env.NEXT_PUBLIC_JAZZCASH_NUMBER || "Provided upon Private Concierge confirmation",
      tillId: "Confirmed at reservation",
    },
    easypaisa: {
      title: "PARAGON FALCON MAISON",
      number: process.env.NEXT_PUBLIC_EASYPAISA_NUMBER || "Provided upon Private Concierge confirmation",
    },
    bank: {
      bankName: "Meezan Bank Limited",
      accountTitle: "PARAGON FALCON MAISON",
      accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT || "Provided upon Private Concierge confirmation",
      iban: process.env.NEXT_PUBLIC_BANK_IBAN || "Provided securely via order confirmation",
      branch: "Clifton Block 4, Karachi",
    },
  },
} as const;

export const PAKISTAN_CITIES: CityInfo[] = [
  {
    name: "Karachi",
    demandIndex: 96,
    courier: "DHL / SkyNet White-Glove Air",
    etaDays: "6–9 Working Days (Insured Air)",
    sameDayEligible: true,
    codAvailable: true,
  },
  {
    name: "Lahore",
    demandIndex: 94,
    courier: "DHL / SkyNet White-Glove Air",
    etaDays: "6–9 Working Days (Insured Air)",
    sameDayEligible: true,
    codAvailable: true,
  },
  {
    name: "Islamabad",
    demandIndex: 91,
    courier: "DHL / Aramex Priority Air",
    etaDays: "6–9 Working Days (Insured Air)",
    sameDayEligible: true,
    codAvailable: true,
  },
  {
    name: "Rawalpindi",
    demandIndex: 74,
    courier: "Aramex / TCS Priority",
    etaDays: "7–10 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Faisalabad",
    demandIndex: 62,
    courier: "SkyNet / TCS Priority",
    etaDays: "7–11 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Multan",
    demandIndex: 58,
    courier: "SkyNet / TCS Priority",
    etaDays: "7–11 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Peshawar",
    demandIndex: 55,
    courier: "Aramex / TCS Priority",
    etaDays: "8–12 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Hyderabad",
    demandIndex: 48,
    courier: "SkyNet / TCS Priority",
    etaDays: "7–10 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Sialkot",
    demandIndex: 52,
    courier: "SkyNet / TCS Priority",
    etaDays: "7–11 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Gujranwala",
    demandIndex: 44,
    courier: "SkyNet / TCS Priority",
    etaDays: "8–11 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Quetta",
    demandIndex: 38,
    courier: "TCS Priority Insured",
    etaDays: "9–13 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
];

export const PAKISTAN_UNIVERSITIES = [
  "Karachi — Clifton / DHA Private Circle",
  "Lahore — Gulberg / DHA Private Circle",
  "Islamabad — F-6 / F-7 / E-7 Private Circle",
  "Overseas Pakistani — UAE / UK / US Delivery",
];

export const CHINA_HUBS = [
  {
    city: "Tongxiang & Inner Mongolia",
    region: "Luxury Wool & Cashmere Belt",
    specialty: "Double-Faced Wool-Cashmere Coats, Tailored Blazers & Brushed Cashmere Caps",
    hubRole: "Single-Piece (MOQ 1) Audited Fine-Fiber Tailoring Houses",
    avgLeadDays: "6–9 days DDP Air",
    typicalUnitCny: "$16 – $61 (MOQ 1)",
  },
  {
    city: "Guangzhou Baiyun & Huadu",
    region: "Guangdong Leather Atelier",
    specialty: "Intrecciato Hand-Woven Calfskin Bags, Pebbled Totes & Velour-Suede Outerwear",
    hubRole: "Export-Grade Full-Grain Calfskin & Suede Workshops",
    avgLeadDays: "6–9 days DDP Air",
    typicalUnitCny: "$39 – $68 (MOQ 1)",
  },
  {
    city: "Wenzhou & Foshan",
    region: "Artisanal Footwear Belt",
    specialty: "Water-Repellent Suede Walk Loafers, Calfskin Penny Loafers & Hand-Stitched Slides",
    hubRole: "Bench-Made Leather Shoemaking & Saddle-Stitched Sandal Studios",
    avgLeadDays: "6–9 days DDP Air",
    typicalUnitCny: "$27 – $38 (MOQ 1)",
  },
  {
    city: "Shenzhen Shuibei & Panyu",
    region: "Fine Jewelry & Horology District",
    specialty: "18K Vacuum PVD Gold Box Chains, Herringbone Necklaces & 925 Sterling Black Onyx",
    hubRole: "Waterproof Vacuum PVD & Precious Metal Casting Ateliers",
    avgLeadDays: "5–8 days DDP Air",
    typicalUnitCny: "$15 – $22 (MOQ 1)",
  },
  {
    city: "Hangzhou & Suzhou",
    region: "Silk & Italian-Weave Textiles",
    specialty: "Mulberry Silk-Crepe Dresses, Vertical-Weave Linen-Silk Shirts & Merino Half-Zips",
    hubRole: "Fine Natural-Fiber Shirting & Fluid Drape Ateliers",
    avgLeadDays: "6–9 days DDP Air",
    typicalUnitCny: "$21 – $33 (MOQ 1)",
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
      ["S", "41.5\"", "27.5\"", "19.5\"", "5'4\"–5'8\" · 54–65 kg"],
      ["M", "43.5\"", "28.5\"", "20.5\"", "5'8\"–5'11\" · 66–76 kg"],
      ["L", "46.0\"", "29.5\"", "21.5\"", "5'11\"–6'1\" · 77–87 kg"],
      ["XL", "48.5\"", "30.5\"", "22.5\"", "6'1\"–6'4\" · 88–99 kg"],
    ],
    rowsCm: [
      ["S", "105 cm", "70 cm", "49.5 cm", "163–173 cm · 54–65 kg"],
      ["M", "110.5 cm", "72.5 cm", "52 cm", "173–180 cm · 66–76 kg"],
      ["L", "117 cm", "75 cm", "54.5 cm", "180–186 cm · 77–87 kg"],
      ["XL", "123 cm", "77.5 cm", "57 cm", "186–193 cm · 88–99 kg"],
    ],
    fitTip:
      "Paragon Falcon outerwear and tailoring follow relaxed European quiet-luxury proportions. Select your true size for a refined fluid drape, or consult our Private WhatsApp Concierge with your height and weight.",
  },
  bottoms: {
    columns: ["Size", "Waist", "Hip", "Outseam Length", "Hem Width"],
    rowsInches: [
      ["S (28–30)", "30\"", "41\"", "41.0\"", "9.2\""],
      ["M (31–32)", "32\"", "43\"", "42.0\"", "9.6\""],
      ["L (33–34)", "34\"", "45\"", "43.0\"", "10.0\""],
      ["XL (35–36)", "36\"", "47\"", "43.5\"", "10.5\""],
    ],
    rowsCm: [
      ["S (28–30)", "76 cm", "104 cm", "104 cm", "23.5 cm"],
      ["M (31–32)", "81 cm", "109 cm", "106.5 cm", "24.5 cm"],
      ["L (33–34)", "86 cm", "114 cm", "109 cm", "25.5 cm"],
      ["XL (35–36)", "91.5 cm", "119.5 cm", "110.5 cm", "26.5 cm"],
    ],
    fitTip:
      "Double-pleated tailored trousers sit cleanly at the natural waist with an elongated, architectural break over suede loafers or leather slides.",
  },
  footwear: {
    columns: ["EU Size", "UK Size", "Foot Length", "Atelier Fit Notes"],
    rowsInches: [
      ["EU 40", "UK 6.5", "9.8\"", "True to Italian EU size"],
      ["EU 41", "UK 7.5", "10.2\"", "True to Italian EU size"],
      ["EU 42", "UK 8", "10.4\"", "Most requested size"],
      ["EU 43", "UK 9", "10.7\"", "True to Italian EU size"],
      ["EU 44", "UK 10", "11.0\"", "Supple calfskin molds to foot"],
    ],
    rowsCm: [
      ["EU 40", "UK 6.5", "25.0 cm", "True to Italian EU size"],
      ["EU 41", "UK 7.5", "25.8 cm", "True to Italian EU size"],
      ["EU 42", "UK 8", "26.5 cm", "Most requested size"],
      ["EU 43", "UK 9", "27.2 cm", "True to Italian EU size"],
      ["EU 44", "UK 10", "28.0 cm", "Supple calfskin molds to foot"],
    ],
    fitTip:
      "Unlined suede loafers and full-grain calfskin loafers mold gently within 2–3 wears. If between sizes, select the larger EU size.",
  },
  slides: {
    columns: ["EU Size", "UK Size", "Insole Length", "Fit Notes"],
    rowsInches: [
      ["EU 37", "UK 4", "9.3\"", "Women's classic fit"],
      ["EU 38", "UK 5", "9.6\"", "Women's most requested"],
      ["EU 39", "UK 6", "9.9\"", "Women's true to size"],
      ["EU 40", "UK 6.5", "10.2\"", "Unisex / Men's S"],
      ["EU 41", "UK 7.5", "10.5\"", "Men's true to size"],
      ["EU 42", "UK 8", "10.8\"", "Men's most requested"],
      ["EU 43", "UK 9", "11.1\"", "Men's true to size"],
      ["EU 44", "UK 10", "11.4\"", "Generous calfskin strap"],
    ],
    rowsCm: [
      ["EU 37", "UK 4", "23.6 cm", "Women's classic fit"],
      ["EU 38", "UK 5", "24.3 cm", "Women's most requested"],
      ["EU 39", "UK 6", "25.0 cm", "Women's true to size"],
      ["EU 40", "UK 6.5", "25.8 cm", "Unisex / Men's S"],
      ["EU 41", "UK 7.5", "26.6 cm", "Men's true to size"],
      ["EU 42", "UK 8", "27.3 cm", "Men's most requested"],
      ["EU 43", "UK 9", "28.0 cm", "Men's true to size"],
      ["EU 44", "UK 10", "28.8 cm", "Generous calfskin strap"],
    ],
    fitTip:
      "Hand-stitched full-grain calfskin slides soften naturally to your arch. For high insteps or wider feet, size up by one EU size.",
  },
  jewelry: {
    columns: ["Length", "Collar Placement", "Weight / Gauge", "Finish Spec"],
    rowsInches: [
      ["18\" (45 cm)", "High Collarbone", "Heavy solid drape", "Waterproof 18K Vacuum PVD / 925 Sterling"],
      ["20\" (50 cm)", "Mid Collarbone (Signature)", "Balanced luxury weight", "Waterproof 18K Vacuum PVD / 925 Sterling"],
      ["22\" (55 cm)", "Relaxed Open-Collar Drop", "Statement drape", "Waterproof 18K Vacuum PVD / 925 Sterling"],
    ],
    rowsCm: [
      ["45 cm", "High Collarbone", "Heavy solid drape", "Waterproof 18K Vacuum PVD / 925 Sterling"],
      ["50 cm", "Mid Collarbone (Signature)", "Balanced luxury weight", "Waterproof 18K Vacuum PVD / 925 Sterling"],
      ["55 cm", "Relaxed Open-Collar Drop", "Statement drape", "Waterproof 18K Vacuum PVD / 925 Sterling"],
    ],
    fitTip:
      "Hypoallergenic, sweat-proof, and tarnish-resistant in Karachi humidity. Arrives in a velvet-lined Paragon Falcon rigid presentation box.",
  },
  bags: {
    columns: ["Edition", "Height", "Width", "Depth", "Carry Capacity"],
    rowsInches: [
      ["OS (Architectural)", "12.6\"", "16.5\"–19.0\"", "6.5\"", "16\" Laptop + Weekend / Travel Essentials"],
    ],
    rowsCm: [
      ["OS (Architectural)", "32 cm", "42–48 cm", "16.5 cm", "16\" Laptop + Weekend / Travel Essentials"],
    ],
    fitTip:
      "Hand-finished full-grain calfskin delivered with cotton dustbag, serial authenticity card, and complimentary white-glove insured courier.",
  },
  accessories: {
    columns: ["Size", "Circumference", "Crown Depth", "Brim Length", "Hardware"],
    rowsInches: [
      ["OS (Tailored)", "21.6\"–24.0\"", "4.5\"", "2.8\"", "Brushed Palladium Clasp"],
    ],
    rowsCm: [
      ["OS (Tailored)", "55–61 cm", "11.5 cm", "7.0 cm", "Brushed Palladium Clasp"],
    ],
    fitTip:
      "Unstructured six-panel brushed cashmere-wool crown with breathable silk-touch interior sweatband and micro-adjustable palladium buckle.",
  },
};

export const HS_CUSTOMS_PRESETS = [
  { label: "Double-Faced Wool Overcoat ($61 MOQ 1)", defaultCny: 439, customsPct: 24, sellingPkr: 44500, lamaPkr: 78000 },
  { label: "Intrecciato Calfskin Weekender ($68 MOQ 1)", defaultCny: 490, customsPct: 26, sellingPkr: 48500, lamaPkr: 95000 },
  { label: "Water-Repellent Suede Loafers ($36 MOQ 1)", defaultCny: 259, customsPct: 26, sellingPkr: 26500, lamaPkr: 48000 },
  { label: "Hand-Stitched Calfskin Slides ($29 MOQ 1)", defaultCny: 209, customsPct: 24, sellingPkr: 21500, lamaPkr: 38000 },
  { label: "18K PVD Gold Falcon Necklace ($17 MOQ 1)", defaultCny: 122, customsPct: 20, sellingPkr: 15500, lamaPkr: 28000 },
  { label: "Brushed Cashmere-Wool Cap ($16 MOQ 1)", defaultCny: 115, customsPct: 22, sellingPkr: 13500, lamaPkr: 24000 },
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
      demandIndex: 45,
      courier: "DHL / SkyNet White-Glove Air",
      etaDays: "7–11 Working Days (Insured Air)",
      sameDayEligible: false,
      codAvailable: true,
    }
  );
}
