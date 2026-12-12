import type { CityInfo } from "./types";

export const USD_TO_PKR = 280;

export const BRAND = {
  name: "PARAGON FALCON",
  shortName: "Paragon Falcon",
  tagline: "Heavyweight Form. Honest Price.",
  subtitle:
    "Architectural contemporary high-street silhouettes crafted in heavyweight fabrics and shipped straight to your doorstep across Pakistan — up to 40% below mall retail.",
  savingsClaim: "Up to 40% below mall retail",
  whatsappNumber: "923008241900",
  whatsappDisplay: "+92 300 8241900",
  instagramHandle: "@paragonfalcon.pk",
  instagramUrl: "https://instagram.com/paragonfalcon.pk",
  email: "care@paragonfalcon.pk",
  hubAddress: "Suite 14, Clifton Block 4 Studio, Karachi, Pakistan",
  freeShippingThreshold: 5000,
  standardShippingPkr: 250,
  prepaidDiscountPkr: 200,
  payments: {
    jazzcash: {
      title: "PARAGON FALCON PK",
      number: "0300-8241900",
      tillId: "00491822",
    },
    easypaisa: {
      title: "PARAGON FALCON PK",
      number: "0345-8241900",
    },
    bank: {
      bankName: "Meezan Bank Limited",
      accountTitle: "PARAGON FALCON APPAREL",
      accountNumber: "0214-0108942105",
      iban: "PK48MEZN0002140108942105",
      branch: "Clifton Block 4, Karachi",
    },
  },
} as const;

export const PAKISTAN_CITIES: CityInfo[] = [
  {
    name: "Karachi",
    demandIndex: 92,
    courier: "SpeedAF / PostEx Direct",
    etaDays: "8–12 Working Days",
    sameDayEligible: true,
    codAvailable: true,
  },
  {
    name: "Lahore",
    demandIndex: 88,
    courier: "SpeedAF / PostEx Express",
    etaDays: "9–13 Working Days",
    sameDayEligible: true,
    codAvailable: true,
  },
  {
    name: "Islamabad",
    demandIndex: 75,
    courier: "Yanwen / TCS Express",
    etaDays: "9–13 Working Days",
    sameDayEligible: true,
    codAvailable: true,
  },
  {
    name: "Rawalpindi",
    demandIndex: 70,
    courier: "Yanwen / TCS Express",
    etaDays: "10–14 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Faisalabad",
    demandIndex: 60,
    courier: "SpeedAF / PostEx",
    etaDays: "10–15 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Multan",
    demandIndex: 52,
    courier: "SpeedAF / CallCourier",
    etaDays: "10–15 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Peshawar",
    demandIndex: 48,
    courier: "Cainiao / TCS",
    etaDays: "11–16 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Hyderabad",
    demandIndex: 45,
    courier: "SpeedAF / PostEx",
    etaDays: "9–14 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Sialkot",
    demandIndex: 42,
    courier: "SpeedAF / CallCourier",
    etaDays: "10–15 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Gujranwala",
    demandIndex: 38,
    courier: "SpeedAF / TCS",
    etaDays: "10–15 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
  {
    name: "Quetta",
    demandIndex: 32,
    courier: "Cainiao / TCS Overland",
    etaDays: "12–17 Working Days",
    sameDayEligible: false,
    codAvailable: true,
  },
];

export const PAKISTAN_UNIVERSITIES = [
  "LUMS — Lahore University of Management Sciences",
  "IBA — Institute of Business Administration Karachi",
  "NUST — National University of Sciences & Technology",
  "FAST-NUCES (Karachi / Lahore / Islamabad)",
  "GIKI — Ghulam Ishaq Khan Institute",
  "Habib University Karachi",
  "NED University of Engineering & Technology",
  "UET Lahore",
  "COMSATS University",
  "SZABIST",
  "Bahria University",
  "University of the Punjab (PUCIT)",
  "Other HEC-Recognized Pakistani University",
];

export const CHINA_HUBS = [
  {
    city: "Guangzhou & Dongguan",
    region: "Guangdong Province",
    specialty: "Corduroy Shackets, Pleated Wide Trousers & Structured Totes",
    hubRole: "Audited Apparel & Leather Goods Specialist Mills",
    avgLeadDays: "10–15 days",
    typicalUnitCny: "$6.98 – $11.95",
  },
  {
    city: "Foshan & Shantou",
    region: "Guangdong Province",
    specialty: "Pigment-Washed Heavy Tees, Cropped Denim Jackets & Knit Polos",
    hubRole: "Specialist Cut-and-Sew & Flat-Knit Textile Houses",
    avgLeadDays: "10–15 days",
    typicalUnitCny: "$8.90 – $13.50",
  },
  {
    city: "Hangzhou & Fuzhou",
    region: "Zhejiang / Fujian",
    specialty: "450gsm Boxy Pullover Hoodies & 240gsm Heavyweight Tees",
    hubRole: "Heavyweight Streetwear Fleece & Combed Cotton Mills",
    avgLeadDays: "8–14 days",
    typicalUnitCny: "$5.00 – $16.98",
  },
  {
    city: "Quanzhou & Xiamen",
    region: "Fujian Province",
    specialty: "Chunky Leather Penny Loafers & Wide-Leg Matte Cargo Trousers",
    hubRole: "Export-Grade Footwear & Technical Workwear Tailoring",
    avgLeadDays: "10–16 days",
    typicalUnitCny: "$7.50 – $12.30",
  },
  {
    city: "Tianjin & Hong Kong",
    region: "Export Knit & Trim",
    specialty: "Fisherman-Rib Cotton Sweaters & Structured 6-Panel Twill Caps",
    hubRole: "Export Knitwear, Woven Labels & Headwear Craft",
    avgLeadDays: "10–15 days",
    typicalUnitCny: "$0.99 – $13.00",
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
    columns: ["Size", "Chest", "Length", "Shoulder", "Height / Weight Guide"],
    rowsInches: [
      ["S", "42\"", "27.5\"", "20.5\"", "5'4\"–5'7\" · 55–64 kg"],
      ["M", "44\"", "28.5\"", "21.5\"", "5'7\"–5'10\" · 65–74 kg"],
      ["L", "46.5\"", "29.5\"", "22.5\"", "5'10\"–6'1\" · 75–85 kg"],
      ["XL", "49\"", "30.5\"", "23.5\"", "6'1\"–6'3\" · 86–98 kg"],
    ],
    rowsCm: [
      ["S", "107 cm", "70 cm", "52 cm", "163–170 cm · 55–64 kg"],
      ["M", "112 cm", "72.5 cm", "54.5 cm", "170–178 cm · 65–74 kg"],
      ["L", "118 cm", "75 cm", "57 cm", "178–185 cm · 75–85 kg"],
      ["XL", "124.5 cm", "77.5 cm", "60 cm", "185–191 cm · 86–98 kg"],
    ],
    fitTip:
      "Paragon Falcon tops are cut with a clean contemporary drop-shoulder drape. Take your usual size for an effortless architectural silhouette, or size down one for a closer tailored fit.",
  },
  bottoms: {
    columns: ["Size", "Waist", "Hip", "Outseam Length", "Leg Opening"],
    rowsInches: [
      ["S (28–30)", "30\"", "41\"", "40.5\"", "9.0\""],
      ["M (31–32)", "32\"", "43\"", "41.5\"", "9.5\""],
      ["L (33–34)", "34\"", "45\"", "42.5\"", "10.0\""],
      ["XL (35–36)", "36\"", "47\"", "43.0\"", "10.5\""],
    ],
    rowsCm: [
      ["S (28–30)", "76 cm", "104 cm", "103 cm", "23 cm"],
      ["M (31–32)", "81 cm", "109 cm", "105.5 cm", "24 cm"],
      ["L (33–34)", "86 cm", "114 cm", "108 cm", "25.5 cm"],
      ["XL (35–36)", "91.5 cm", "119.5 cm", "109 cm", "26.5 cm"],
    ],
    fitTip:
      "Wide-leg cargos and double-pleated trousers sit cleanly at the natural waist with a full architectural break over chunky loafers or minimal sneakers.",
  },
  footwear: {
    columns: ["EU Size", "UK Size", "Foot Length", "Fit Notes"],
    rowsInches: [
      ["EU 40", "UK 6.5", "9.8\"", "True to size"],
      ["EU 41", "UK 7.5", "10.2\"", "True to size"],
      ["EU 42", "UK 8", "10.4\"", "Most popular"],
      ["EU 43", "UK 9", "10.7\"", "True to size"],
      ["EU 44", "UK 10", "11.0\"", "Generous toe box"],
    ],
    rowsCm: [
      ["EU 40", "UK 6.5", "25.0 cm", "True to size"],
      ["EU 41", "UK 7.5", "25.8 cm", "True to size"],
      ["EU 42", "UK 8", "26.5 cm", "Most popular"],
      ["EU 43", "UK 9", "27.2 cm", "True to size"],
      ["EU 44", "UK 10", "28.0 cm", "Generous toe box"],
    ],
    fitTip:
      "Chunky penny loafers run true to EU sizing. Measure heel-to-toe against a wall; if between sizes or wearing thick socks, choose the larger EU size.",
  },
  bags: {
    columns: ["Size", "Height", "Width", "Depth", "Strap Drop"],
    rowsInches: [
      ["OS (One Size)", "12.2\"", "10.2\"", "4.3\"", "20.5\"–23.6\""],
    ],
    rowsCm: [
      ["OS (One Size)", "31 cm", "26 cm", "11 cm", "52–60 cm"],
    ],
    fitTip:
      "Structured vertical commuter tote cleanly fits an iPad, 13-inch laptop sleeve, notebook, and daily essentials.",
  },
  accessories: {
    columns: ["Size", "Circumference", "Crown Depth", "Brim Length", "Closure"],
    rowsInches: [
      ["OS (One Size)", "21.6\"–24.0\"", "4.5\"", "2.8\"", "Brushed Metal Strap"],
    ],
    rowsCm: [
      ["OS (One Size)", "55–61 cm", "11.5 cm", "7.0 cm", "Brushed Metal Strap"],
    ],
    fitTip: "Adjustable brushed nickel slide buckle fits almost all adult head sizes cleanly.",
  },
};

export const HS_CUSTOMS_PRESETS = [
  { label: "240gsm Graphic Tee ($5.00)", defaultCny: 36, customsPct: 28, sellingPkr: 2950, lamaPkr: 3950 },
  { label: "450gsm Boxy Hoodie ($16.98)", defaultCny: 122, customsPct: 30, sellingPkr: 7150, lamaPkr: 8450 },
  { label: "Corduroy Shacket ($6.98)", defaultCny: 50, customsPct: 30, sellingPkr: 5950, lamaPkr: 9450 },
  { label: "Chunky Penny Loafers ($7.50)", defaultCny: 54, customsPct: 32, sellingPkr: 6450, lamaPkr: 11950 },
  { label: "Minimalist Tote Bag ($7.50)", defaultCny: 54, customsPct: 30, sellingPkr: 6250, lamaPkr: 11950 },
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
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function getCityInfo(cityName: string): CityInfo {
  return (
    PAKISTAN_CITIES.find(
      (c) => c.name.toLowerCase() === cityName.trim().toLowerCase()
    ) ?? {
      name: cityName,
      demandIndex: 35,
      courier: "SpeedAF / TCS Nationwide",
      etaDays: "10–15 Working Days",
      sameDayEligible: false,
      codAvailable: true,
    }
  );
}
