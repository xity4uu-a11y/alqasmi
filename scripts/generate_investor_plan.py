import os
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

OUT_XLSX = r"C:\Users\awaid\.gemini\antigravity\scratch\alqasmi\exports\PARAGON-FALCON-Investor-Stock-Plan-2026.xlsx"
os.makedirs(os.path.dirname(OUT_XLSX), exist_ok=True)

wb = openpyxl.Workbook()

# Styles
DARK = PatternFill("solid", fgColor="111111")
GOLD = PatternFill("solid", fgColor="C5A879")
SAND = PatternFill("solid", fgColor="F3F2EE")
WHITE = PatternFill("solid", fgColor="FFFFFF")
GREEN_BG = PatternFill("solid", fgColor="E6F4EA")
BORDER_SIDE = Side(style="thin", color="D8D4CA")
CELL_BORDER = Border(left=BORDER_SIDE, right=BORDER_SIDE, top=BORDER_SIDE, bottom=BORDER_SIDE)

FONT_TITLE = Font(name="Calibri", size=15, bold=True, color="FFFFFF")
FONT_SUB = Font(name="Calibri", size=10, italic=True, color="E5E2DA")
FONT_HDR = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
FONT_SEC = Font(name="Calibri", size=11, bold=True, color="111111")
FONT_REG = Font(name="Calibri", size=10, color="111111")
FONT_BOLD = Font(name="Calibri", size=10, bold=True, color="111111")
FONT_GREEN = Font(name="Calibri", size=10, bold=True, color="0F5132")

def style_banner(ws, max_col, title, subtitle):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max_col)
    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=max_col)
    c1 = ws.cell(1, 1, title)
    c2 = ws.cell(2, 1, subtitle)
    c1.font, c1.fill = FONT_TITLE, DARK
    c2.font, c2.fill = FONT_SUB, DARK
    c1.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 28
    ws.row_dimensions[2].height = 20

# ══════════════════════════════════════════════════════════════════════════════
# TAB 1: INVESTOR SUMMARY ($5,000 & $10,000 SEED PLAN)
# ══════════════════════════════════════════════════════════════════════════════
ws1 = wb.active
ws1.title = "1. Investor $5k-$10k Plan"
style_banner(
    ws1, 6,
    "PARAGON FALCON — INVESTOR SEED CAPITAL & LAUNCH MODEL ($5,000 – $10,000)",
    "Live Storefront: https://paragon-falcon.vercel.app  |  WhatsApp: +92 321 1754734  |  Exchange Rate: 1 USD = PKR 280"
)

ws1.cell(4, 1, "A. RECOMMENDED CAPITAL ALLOCATION (DO NOT PUT 100% INTO INVENTORY)").font = FONT_SEC
headers1 = ["Allocation Bucket", "% Share", "$5,000 Lean Seed (PKR)", "$10,000 Scale Seed (PKR)", "What It Funds", "Strategic Risk Control"]
for col, h in enumerate(headers1, 1):
    cell = ws1.cell(5, col, h)
    cell.font, cell.fill, cell.border = FONT_HDR, DARK, CELL_BORDER
    cell.alignment = Alignment(horizontal="center" if col in (2, 3, 4) else "left", vertical="center")
ws1.row_dimensions[5].height = 24

alloc_rows = [
    ("Batch 1 Hero Inventory (China Bulk + Custom Tags)", 0.45, 630000, 1260000, "Focus ONLY on top 6-8 Hero SKUs (280GSM Tees & Wide Trousers) — 375 to 750 pcs stocked in Karachi.", "Deep S/M/L/XL sizing so winning Meta Ads never run out of M/L."),
    ("Meta & Instagram Reels Ads + Creator UGC", 0.30, 420000, 840000, "Daily performance ads across KHI/LHE/ISB + 12 real-stock UGC Reels.", "Drives 20-50 daily COD orders; pauses weak creatives within 48h."),
    ("Custom Labels, Frosted Packaging & Studio Shoot", 0.15, 210000, 420000, "Woven Paragon Falcon neck tags, falcon embroidery, hangtags, frosted zip bags & shoot.", "Gives Rs 2,950-5,850 garments Rs 8,000+ perceived brand value."),
    ("COD Cashflow Buffer (PostEx/TCS Remittance Float)", 0.10, 140000, 280000, "Covers 7-12 day courier COD settlement cycle, shipping & fast restock.", "Prevents cashflow crunch while courier remittances clear."),
]

for idx, (bucket, pct, pkr5, pkr10, funds, ctrl) in enumerate(alloc_rows, start=6):
    bg = WHITE if idx % 2 == 0 else SAND
    vals = [bucket, pct, pkr5, pkr10, funds, ctrl]
    for col, v in enumerate(vals, 1):
        c = ws1.cell(idx, col, v)
        c.font = FONT_BOLD if col == 1 else FONT_REG
        c.fill, c.border = bg, CELL_BORDER
        c.alignment = Alignment(vertical="center", wrap_text=True, horizontal="right" if col in (2, 3, 4) else "left")
        if col == 2:
            c.number_format = "0%"
        elif col in (3, 4):
            c.number_format = '#,##0'
    ws1.row_dimensions[idx].height = 30

# Total row
ws1.cell(10, 1, "TOTAL SEED INVESTMENT").font = FONT_HDR
ws1.cell(10, 2, "=SUM(B6:B9)").number_format = "0%"
ws1.cell(10, 3, "=SUM(C6:C9)").number_format = '#,##0'
ws1.cell(10, 4, "=SUM(D6:D9)").number_format = '#,##0'
ws1.cell(10, 5, "PKR 14 Lac ($5,000) to PKR 28 Lac ($10,000) Turnkey Launch").font = FONT_HDR
ws1.cell(10, 6, "Stock owned locally in Karachi · Zero 15-day dropship delays").font = FONT_HDR
for col in range(1, 7):
    c = ws1.cell(10, col)
    c.font, c.fill, c.border = FONT_HDR, DARK, CELL_BORDER
    c.alignment = Alignment(vertical="center", horizontal="right" if col in (2, 3, 4) else "left")
ws1.row_dimensions[10].height = 24

# Unit Economics & 90-Day P&L Projection ($10,000 Batch 1 Sell-Through)
ws1.cell(12, 1, "B. BATCH 1 CONSERVATIVE UNIT ECONOMICS & INVESTOR PAYBACK PROJECTION (PER 750 PCS SOLD OVER 60–90 DAYS)").font = FONT_SEC
pl_headers = ["Metric", "Assumption / Formula", "$5,000 Plan (375 pcs)", "$10,000 Plan (750 pcs)", "Notes for Investor", "Benchmark"]
for col, h in enumerate(pl_headers, 1):
    c = ws1.cell(13, col, h)
    c.font, c.fill, c.border = FONT_HDR, DARK, CELL_BORDER
ws1.row_dimensions[13].height = 22

pl_rows = [
    ("Gross Retail Value (Blended Avg Rs 4,400/pc)", "Weighted mix of 60% Tees (Rs 2,950-3,250) + 40% Trousers/Polos (Rs 4,950-5,850)", 1650000, 3300000, "Conservative blended ASP Rs 4,400/unit", "Lama ASP ~Rs 5,800"),
    ("Less: COD Return / RTO Allowance (12% Unsold Restocked)", "Returned parcels return to stock; costs only ~Rs 250 courier fee", -45000, -90000, "Local 2-4 day shipping keeps RTO low (10-14% vs 40% dropship)", "Pakistan Avg 15-20%"),
    ("Net Realized Revenue (Full Batch Sell-Through)", "Cash collected via PostEx / TCS COD + JazzCash/IBFT", "=C14+C15", "=D14+D15", "High repeat orders via WhatsApp & Bundle offers", "88%+ Delivery Rate"),
    ("Less: Landed Inventory Cost (COGS)", "Avg landed Rs 1,680/pc incl. China bulk + customs + Paragon Falcon tags", -630000, -1260000, "Avg 61% gross product margin across Drop 01", "60%+ Target Margin"),
    ("Less: Meta Ads & UGC Customer Acquisition (22% of Rev)", "Target ROAS 4.2x (CAC ~Rs 950–1,100 per order)", -360000, -720000, "Bundle offers (Tee + Trouser Rs 7,950) double AOV & cut CAC%", "ROAS 3.5x–5.0x"),
    ("Less: Local Courier, Packaging & Pick-Pack-Ship", "Rs 240/order PostEx/TCS + frosted zip bags + staff packing", -125000, -250000, "Free shipping above Rs 5,000 drives 2-item carts", "Rs 220-280/parcel"),
    ("ESTIMATED NET OPERATING PROFIT (BATCH 1 CYCLE)", "Before founder/investor profit split", "=SUM(C16:C19)", "=SUM(D16:D19)", "Investor capital + profit recovers within 1–2 stock rotations!", "28%–30% Net Margin"),
]

for idx, (m, fml, v5, v10, note, bench) in enumerate(pl_rows, start=14):
    is_total = idx == 20
    bg = GREEN_BG if is_total else (WHITE if idx % 2 == 0 else SAND)
    for col, val in enumerate([m, fml, v5, v10, note, bench], 1):
        c = ws1.cell(idx, col, val)
        c.font = FONT_GREEN if is_total else (FONT_BOLD if col == 1 else FONT_REG)
        c.fill, c.border = bg, CELL_BORDER
        c.alignment = Alignment(vertical="center", wrap_text=True, horizontal="right" if col in (3, 4) else "left")
        if col in (3, 4):
            c.number_format = '#,##0'
    ws1.row_dimensions[idx].height = 26

widths1 = [38, 22, 22, 22, 46, 30]
for i, w in enumerate(widths1, 1):
    ws1.column_dimensions[get_column_letter(i)].width = w

# ══════════════════════════════════════════════════════════════════════════════
# TAB 2: 18-SKU HIGH-STREET BULK SOURCING & MARGIN MATRIX
# ══════════════════════════════════════════════════════════════════════════════
ws2 = wb.create_sheet("2. 18-SKU Bulk Margin Sheet")
style_banner(
    ws2, 12,
    "PARAGON FALCON DROP 01 — CHINA BULK SOURCING, LANDED COST & PROFIT MARGIN SHEET",
    "All 18 live SKUs on https://paragon-falcon.vercel.app  |  Batch 1 Focus = Top 8 Hero SKUs marked ★ HERO"
)

headers2 = [
    "SKU", "Category", "Product Name", "Type", "Batch 1 Priority",
    "China Factory (CNY)", "Factory (USD)", "Landed Cost (PKR)", "Our Retail (PKR)",
    "Gross Profit (PKR)", "Gross Margin %", "Batch 1 Qty ($10k)"
]
for col, h in enumerate(headers2, 1):
    c = ws2.cell(4, col, h)
    c.font, c.fill, c.border = FONT_HDR, DARK, CELL_BORDER
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
ws2.row_dimensions[4].height = 26

skus = [
    ("PF-01", "Men", "Heavyweight 280GSM Falcon Boxy Tee — Bone Ivory", "T-Shirt", "★ HERO (Batch 1)", 34, 4.70, 1180, 2950, 150),
    ("PF-02", "Men", "Heavyweight 280GSM Washed Boxy Tee — Charcoal", "T-Shirt", "★ HERO (Batch 1)", 36, 5.00, 1240, 3150, 120),
    ("PF-03", "Men", "Double-Pleated Relaxed Wide Trousers — Stone Sand", "Trousers", "★ HERO (Batch 1)", 68, 9.40, 2150, 5450, 100),
    ("PF-04", "Men", "Architectural Relaxed Twill Cargo Trousers — Olive", "Trousers", "★ HERO (Batch 1)", 72, 10.00, 2280, 5850, 80),
    ("PF-05", "Men", "Relaxed Straight-Fit Everyday Chino Trousers — Black", "Trousers", "★ HERO (Batch 1)", 61, 8.50, 1960, 4950, 80),
    ("PF-06", "Men", "Textured Open-Knit Johnny Collar Polo — Noir", "Polo", "Batch 2", 56, 7.80, 1760, 4450, 0),
    ("PF-07", "Men", "Vertical-Weave Linen Blend Camp Shirt — Ecru", "Shirt", "Batch 2", 59, 8.20, 1890, 4950, 0),
    ("PF-08", "Men", "Brushed Corduroy Utility Overshirt — Espresso", "Overshirt", "Winter Drop", 88, 12.20, 2690, 6950, 0),
    ("PF-09", "Women", "Women's 260GSM Cropped Boxy Tee — Chalk White", "T-Shirt", "★ HERO (Batch 1)", 32, 4.45, 1120, 2850, 100),
    ("PF-10", "Women", "Women's High-Waist Pleated Wide Trousers — Taupe", "Trousers", "★ HERO (Batch 1)", 64, 8.90, 2050, 5250, 70),
    ("PF-11", "Women", "Women's 440GSM Heavyweight Boxy Hoodie — Charcoal", "Hoodie", "Winter Drop", 82, 11.40, 2480, 6450, 0),
    ("PF-12", "Women", "Women's Fine Ribbed Knit Cardigan — Soft Oat", "Knitwear", "Batch 2", 70, 9.70, 2180, 5650, 0),
    ("PF-13", "Women", "Women's Belted Linen-Blend Midi Shirt Dress — Sand", "Shirt", "Batch 2", 72, 10.00, 2250, 5950, 0),
    ("PF-14", "Women", "Women's Relaxed Everyday Tailored Blazer — Espresso", "Outerwear", "Batch 2", 108, 15.00, 3290, 8450, 0),
    ("PF-15", "Unisex", "Signature Falcon 280GSM Boxy Tee — Stone Sage", "T-Shirt", "★ HERO (Batch 1)", 37, 5.15, 1280, 3250, 80),
    ("PF-16", "Unisex", "440GSM Washed Loopback Pullover Hoodie — Slate", "Hoodie", "Winter Drop", 82, 11.40, 2480, 6450, 0),
    ("PF-17", "Unisex", "Ribbed Heavyweight Quarter-Zip Knit — Heather Oat", "Knitwear", "Winter Drop", 74, 10.30, 2340, 5950, 0),
    ("PF-18", "Unisex", "Unstructured Washed Cotton Twill Cap — Sand", "Accessories", "Add-On Upsell", 24, 3.35, 860, 2450, 0),
]

for idx, (sku, cat, name, itype, prio, cny, usd, landed, retail, qty) in enumerate(skus, start=5):
    is_hero = "HERO" in prio
    bg = GREEN_BG if is_hero else (WHITE if idx % 2 == 0 else SAND)
    row_vals = [
        sku, cat, name, itype, prio, cny, usd, landed, retail,
        f"=I{idx}-H{idx}", f"=J{idx}/I{idx}", qty
    ]
    for col, v in enumerate(row_vals, 1):
        c = ws2.cell(idx, col, v)
        c.font = FONT_GREEN if (is_hero and col in (5, 10, 11)) else (FONT_BOLD if col in (1, 9) else FONT_REG)
        c.fill, c.border = bg, CELL_BORDER
        c.alignment = Alignment(vertical="center", horizontal="right" if col >= 6 else ("center" if col in (1, 2, 4) else "left"))
        if col == 6: c.number_format = '¥#,##0'
        elif col == 7: c.number_format = '$#,##0.00'
        elif col in (8, 9, 10): c.number_format = '#,##0'
        elif col == 11: c.number_format = '0.0%'
        elif col == 12: c.number_format = '#,##0'
    ws2.row_dimensions[idx].height = 22

# Summary Row
r_sum = 5 + len(skus)
ws2.cell(r_sum, 1, "TOTAL").font = FONT_HDR
ws2.cell(r_sum, 3, "8 Batch-1 Hero SKUs = 780 pcs (~PKR 12.6 Lac Landed Stock)")
ws2.cell(r_sum, 8, f"=SUMPRODUCT(H5:H{r_sum-1},L5:L{r_sum-1})").number_format = '#,##0'
ws2.cell(r_sum, 9, f"=SUMPRODUCT(I5:I{r_sum-1},L5:L{r_sum-1})").number_format = '#,##0'
ws2.cell(r_sum, 10, f"=I{r_sum}-H{r_sum}").number_format = '#,##0'
ws2.cell(r_sum, 11, f"=J{r_sum}/I{r_sum}").number_format = '0.0%'
ws2.cell(r_sum, 12, f"=SUM(L5:L{r_sum-1})").number_format = '#,##0'
for col in range(1, 13):
    c = ws2.cell(r_sum, col)
    c.font, c.fill, c.border = FONT_HDR, DARK, CELL_BORDER
    c.alignment = Alignment(vertical="center", horizontal="right" if col >= 6 else "left")
ws2.row_dimensions[r_sum].height = 25

widths2 = [9, 10, 44, 12, 18, 14, 12, 15, 15, 16, 14, 14]
for i, w in enumerate(widths2, 1):
    ws2.column_dimensions[get_column_letter(i)].width = w

# ══════════════════════════════════════════════════════════════════════════════
# TAB 3: HYBRID SOURCING PLAYBOOK (CHINA VS PAKISTAN EXPORT OEM)
# ══════════════════════════════════════════════════════════════════════════════
ws3 = wb.create_sheet("3. China vs PK OEM Strategy")
style_banner(
    ws3, 5,
    "SMART SOURCING ADVANTAGE — CHINA BULK vs. PAKISTAN EXPORT-GRADE FACTORIES",
    "Why importing woven trousers/knits from China + restocking 280GSM cotton tees in Faisalabad/Lahore maximizes investor ROI"
)

headers3 = ["Product Category", "Best Sourcing Origin", "Typical Landed Cost (PKR)", "MOQ & Lead Time", "Investor Advantage"]
for col, h in enumerate(headers3, 1):
    c = ws3.cell(4, col, h)
    c.font, c.fill, c.border = FONT_HDR, DARK, CELL_BORDER
ws3.row_dimensions[4].height = 24

strat_rows = [
    ("280GSM Heavyweight Boxy Tees & 440GSM Hoodies", "Pakistan Export OEM (Faisalabad/Lahore) OR Guangzhou Bulk", "Rs 850 – 1,250 (Local) vs Rs 1,180 – 1,350 (China)", "100–150 pcs · 10–14 days local / 18 days China", "Zero import customs duty on local cotton restocks = 65%+ gross margin!"),
    ("Double-Pleated Wide Trousers & Twill Cargos", "Ningbo / Guangzhou China Bulk (DDP Sea/Air)", "Rs 1,960 – 2,280 landed (incl. duty & freight)", "100–120 pcs · 16–22 days to Karachi", "Superior structured twill finishing, concealed waist tabs & crisp drape."),
    ("Open-Knit Johnny Polos & Ribbed Cardigans", "Dongguan Dalang China Flat-Knit Mills", "Rs 1,760 – 2,180 landed", "80–100 pcs · 15–20 days to Karachi", "12-gauge fashion knits hard to replicate locally at small MOQ."),
    ("Custom Woven Neck Labels, Hangtags & Frosted Bags", "Karachi / Lahore Print Hub OR China Factory Attach", "Rs 85 – 140 per garment full packaging set", "1,000 labels (~Rs 15,000 total)", "Same premium unboxing & collar tag feel as Rs 8,000+ retail brands."),
]

for idx, vals in enumerate(strat_rows, start=5):
    bg = WHITE if idx % 2 == 0 else SAND
    for col, v in enumerate(vals, 1):
        c = ws3.cell(idx, col, v)
        c.font = FONT_BOLD if col == 1 else FONT_REG
        c.fill, c.border = bg, CELL_BORDER
        c.alignment = Alignment(vertical="center", wrap_text=True)
    ws3.row_dimensions[idx].height = 36

widths3 = [34, 34, 28, 28, 44]
for i, w in enumerate(widths3, 1):
    ws3.column_dimensions[get_column_letter(i)].width = w

wb.save(OUT_XLSX)
print("Saved Investor Workbook:", OUT_XLSX, f"({os.path.getsize(OUT_XLSX)//1024} KB)")
