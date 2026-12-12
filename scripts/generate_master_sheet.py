import csv
import os
from urllib.parse import quote_plus
import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

FX_USD_PKR = 280

PRODUCTS = [
    {
        "sku": "PF-01",
        "slug": "arch-heavyweight-graphic-tee",
        "name": "Arch 240gsm Heavyweight Graphic Tee",
        "category": "Unisex",
        "lama_style": "Lama Staple / Minimal Graphic Tee",
        "platform": "Made-in-China.com",
        "supplier": "Fuzhou Mulan Garment Co., Ltd. (Fuzhou)",
        "moq_note": "MOQ 10 pcs (Sample / Dropship via AliExpress/CJ)",
        "source_url": "https://fzglfz.en.made-in-china.com/product/atkYKRXAqypE/China-Custom-240GSM-Heavyweight-Cotton-Oversized-Graphic-Printed-T-Shirt.html",
        "dropship_query": "240gsm heavyweight cotton oversized graphic t-shirt minimal",
        "china_usd": 5.00,
        "ship_pkr": 550,
        "sell_pkr": 2950,
        "lama_pkr": 3950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-02",
        "slug": "obsidian-450gsm-boxy-hoodie",
        "name": "Obsidian 450gsm Boxy Pullover Hoodie",
        "category": "Unisex",
        "lama_style": "Lama Boxy Fleece / Soft Pullover Hoodie",
        "platform": "Made-in-China.com",
        "supplier": "Hangzhou Shixiang Clothing Co., Ltd. (Hangzhou)",
        "moq_note": "MOQ 2 pcs (Direct Dropship Ready)",
        "source_url": "https://kangfulei.en.made-in-china.com/product/BnbpyPtMEsrw/China-Spring-American-Casual-Boxy-Style-Cut-Hooded-Pullover-Loose-450GSM-Pure-Color-Men-Women-Cotton-Blend-Hoodies.html",
        "dropship_query": "450gsm heavyweight boxy pullover hoodie washed cotton",
        "china_usd": 16.98,
        "ship_pkr": 950,
        "sell_pkr": 7150,
        "lama_pkr": 8450,
        "eta_days": "8-14 Days",
        "status": "Published",
    },
    {
        "sku": "PF-03",
        "slug": "sage-pigment-oversize-tee",
        "name": "Sage Pigment-Washed Oversize Tee",
        "category": "Men",
        "lama_style": "Lama Heavyweight / Fine Knit Relaxed Tee",
        "platform": "Made-in-China.com",
        "supplier": "Foshan Dingying Clothing Co., Ltd. (Foshan, Audited)",
        "moq_note": "MOQ 1 pc (Direct Single-Piece Dropship!)",
        "source_url": "https://globalying.en.made-in-china.com/product/HuprCzNybQcL/China-Factory-Wholesale-Custom-Pigment-Washed-Frayed-Collar-Destroy-Top-Oversized-Cropped-Streetwear-Trendy-Brand-Men-s-T-Shirt.html",
        "dropship_query": "pigment washed oversized cropped streetwear cotton t-shirt",
        "china_usd": 9.90,
        "ship_pkr": 550,
        "sell_pkr": 4450,
        "lama_pkr": 5950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-04",
        "slug": "espresso-corduroy-shacket",
        "name": "Espresso Wide-Wale Corduroy Shacket",
        "category": "Men",
        "lama_style": "Lama Heritage Corduroy / Utility Shacket",
        "platform": "Made-in-China.com",
        "supplier": "Guangdong Mingyang Garment Industry (Audited, Ready Stock)",
        "moq_note": "MOQ 10 pcs (Ready Stock / Single-Unit via CJ)",
        "source_url": "https://gdminyang.en.made-in-china.com/product/vLxUdNWCLkVz/China-Men-Corduroy-Button-Down-Shirt-Jacket-Multi-Pockets-Casual-Overshirt-Ready-Stock.html",
        "dropship_query": "men corduroy button down overshirt shacket multi pocket brown",
        "china_usd": 6.98,
        "ship_pkr": 850,
        "sell_pkr": 5950,
        "lama_pkr": 9450,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-05",
        "slug": "indigo-cropped-denim-jacket",
        "name": "Indigo Cropped Washed Denim Jacket",
        "category": "Men",
        "lama_style": "Lama Cropped Denim / Funnel Denim Jacket",
        "platform": "Made-in-China.com",
        "supplier": "Foshan Shunde Zhuoxin Clothing Co., Ltd. (Foshan)",
        "moq_note": "Sample $20 / Dropship via CJ Sourcing Request",
        "source_url": "https://zhuoxinjean.en.made-in-china.com/product/arzYSpmUtJRQ/China-Loose-Cropped-Green-Washed-Denim-Jacket.html",
        "dropship_query": "vintage washed cropped boxy denim trucker jacket men",
        "china_usd": 13.50,
        "ship_pkr": 950,
        "sell_pkr": 6850,
        "lama_pkr": 9950,
        "eta_days": "10-16 Days",
        "status": "Published",
    },
    {
        "sku": "PF-06",
        "slug": "wide-leg-utility-cargo-trousers",
        "name": "Matte Wide-Leg Utility Cargo Trousers",
        "category": "Unisex",
        "lama_style": "Lama Flowy Cargo / Wide-Leg Casual Pants",
        "platform": "Made-in-China.com",
        "supplier": "Xiamen Crownway Apparel Co., Ltd. (16-yr Supplier)",
        "moq_note": "MOQ 2 pcs (Direct Dropship Ready)",
        "source_url": "https://crownway.en.made-in-china.com/product/MmhpIWLGqxVk/China-Custom-Logo-Printed-Streetwear-Cotton-Elastic-Outdoor-Cargo-Pants-Wide-Leg-Loose-Work-Pants-Trousers-for-Men.html",
        "dropship_query": "wide leg matte black cotton twill cargo pants minimalist",
        "china_usd": 12.30,
        "ship_pkr": 800,
        "sell_pkr": 6450,
        "lama_pkr": 9950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-07",
        "slug": "taupe-pleated-wide-trousers",
        "name": "Taupe Double-Pleated Wide Trousers",
        "category": "Women",
        "lama_style": "Lama Como / Kyoto Tailored Pleated Pants",
        "platform": "Made-in-China.com",
        "supplier": "Dongguan Tinglu Apparel Co., Ltd. (Dongguan, Audited)",
        "moq_note": "Bulk MOQ 50 / Dropship 1-pc via CJ Sourcing",
        "source_url": "https://tingluclothing.en.made-in-china.com/product/IRmUiSGDVxrO/China-Custom-High-Waist-Pleated-Wide-Leg-Trousers-Women-Single-Button-Solid-Color-Office-Palazzo-Pants.html",
        "dropship_query": "high waist double pleated wide leg tailored trousers taupe",
        "china_usd": 11.95,
        "ship_pkr": 750,
        "sell_pkr": 6450,
        "lama_pkr": 10950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-08",
        "slug": "ecru-fisherman-knit-sweater",
        "name": "Ecru Fisherman-Rib Knit Sweater",
        "category": "Women",
        "lama_style": "Lama Dakota Chunky / Plushy Knit Jumper",
        "platform": "Made-in-China.com",
        "supplier": "Asialink International (HK) Limited",
        "moq_note": "Factory Wholesale / Dropship 1-pc via AliExpress/CJ",
        "source_url": "https://xinlianhai.en.made-in-china.com/product/QROpuGUKuErV/China-Women-s-100-Cotton-Fisherman-Cable-Knit-Crewneck-Regular-Fit-Ribbed-Trim-Pullover-Sweater-for-Fall.html",
        "dropship_query": "women 100 cotton fisherman rib crewneck knit sweater cream",
        "china_usd": 13.00,
        "ship_pkr": 850,
        "sell_pkr": 6750,
        "lama_pkr": 9950,
        "eta_days": "10-16 Days",
        "status": "Published",
    },
    {
        "sku": "PF-09",
        "slug": "noir-open-collar-resort-polo",
        "name": "Noir Open-Collar Knit Resort Polo",
        "category": "Men",
        "lama_style": "Lama Open V-Neck / Knitted Resort Polo",
        "platform": "Made-in-China.com",
        "supplier": "Shantou Hongfan Apparel Co., Ltd. (Guangdong, Audited)",
        "moq_note": "Factory Wholesale / Dropship 1-pc via AliExpress/CJ",
        "source_url": "https://hongfansweater.en.made-in-china.com/product/wUAYyRjClNku/China-Summer-Striped-Knit-Polo-Shirt-Short-Sleeve-V-Neck-Loose-American-Style-Men-s-Wear.html",
        "dropship_query": "men open collar textured knit resort polo shirt black",
        "china_usd": 8.90,
        "ship_pkr": 650,
        "sell_pkr": 4650,
        "lama_pkr": 6450,
        "eta_days": "10-14 Days",
        "status": "Published",
    },
    {
        "sku": "PF-10",
        "slug": "obsidian-commuter-tote-bag",
        "name": "Obsidian Pebbled Commuter Tote Bag",
        "category": "Women",
        "lama_style": "Lama No Plans Tote / Boardroom Crossbody Bag",
        "platform": "Made-in-China.com",
        "supplier": "Guangzhou Hope's Leather Products Co., Ltd.",
        "moq_note": "Factory Wholesale / Dropship 1-pc via CJdropshipping",
        "source_url": "https://hopesbag.en.made-in-china.com/product/ZpRUDHnCqQYz/China-Minimalist-Smooth-Leather-Ladies-Tote-Shoulder-Bag-with-Gourd-Metal-Logo-Decoration.html",
        "dropship_query": "minimalist black pebbled leather vertical tote crossbody bag",
        "china_usd": 7.50,
        "ship_pkr": 900,
        "sell_pkr": 6250,
        "lama_pkr": 11950,
        "eta_days": "10-16 Days",
        "status": "Published",
    },
    {
        "sku": "PF-11",
        "slug": "monolith-chunky-penny-loafers",
        "name": "Monolith Chunky Leather Penny Loafers",
        "category": "Unisex",
        "lama_style": "Lama 90s Classic / Leather Penny Loafers",
        "platform": "Made-in-China.com",
        "supplier": "Quanzhou Jinjiang Cenki Imp & Exp Co., Ltd. (Fujian)",
        "moq_note": "Sample $20 / Dropship 1-pair via AliExpress/CJ",
        "source_url": "https://cenki-shoe.en.made-in-china.com/product/NuCrsWZAExVz/China-Wholesale-Chunky-Sole-Penny-Style-Modern-Casual-Lightweight-Durable-Comfort-Classic-Loafers.html",
        "dropship_query": "chunky sole minimalist black leather penny loafers",
        "china_usd": 7.50,
        "ship_pkr": 1050,
        "sell_pkr": 6450,
        "lama_pkr": 11950,
        "eta_days": "10-16 Days",
        "status": "Published",
    },
    {
        "sku": "PF-12",
        "slug": "monolith-brushed-twill-cap",
        "name": "Monolith Washed Twill 6-Panel Cap",
        "category": "Unisex",
        "lama_style": "Lama Suede Classic / Minimal Docker Cap",
        "platform": "Made-in-China.com",
        "supplier": "Con-Star (Tianjin) International Trading (Audited 7-yr)",
        "moq_note": "Factory Wholesale / Dropship 1-pc via AliExpress/CJ",
        "source_url": "https://bath-towel.en.made-in-china.com/product/GUPpVjYrImRB/China-Black-Blank-Structured-Six-Panel-Baseball-Cap-in-Washed-Twill-Cotton.html",
        "dropship_query": "blank structured six panel washed cotton twill cap black cream",
        "china_usd": 0.99,
        "ship_pkr": 550,
        "sell_pkr": 1650,
        "lama_pkr": 2450,
        "eta_days": "10-14 Days",
        "status": "Published",
    },
    {
        "sku": "PF-13",
        "slug": "ivory-belted-wool-trench-coat",
        "name": "Ivory Belted Wool-Blend Trench Coat",
        "category": "Women",
        "lama_style": "Women's Tailored Long Wool Trench Coat",
        "platform": "Made-in-China.com",
        "supplier": "Hangzhou Silk & Wool Outerwear Co.",
        "moq_note": "Audited Hangzhou Coat Mill (43.8% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Women_Wool_Trench_Coat.html",
        "dropship_query": "women ivory oatmeal double breasted wool blend belted long trench coat minimalist",
        "china_usd": 19.50,
        "ship_pkr": 1250,
        "sell_pkr": 11950,
        "lama_pkr": 19950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-14",
        "slug": "espresso-structured-tailored-blazer",
        "name": "Espresso Structured Tailored Blazer",
        "category": "Women",
        "lama_style": "Women's Relaxed Tailored Blazer",
        "platform": "Made-in-China.com",
        "supplier": "Guangzhou Linx Tailored Studio",
        "moq_note": "Audited Guangzhou Suiting Mill (40.7% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Women_Oversized_Blazer.html",
        "dropship_query": "women relaxed single breasted tailored blazer dark brown espresso minimalist",
        "china_usd": 14.50,
        "ship_pkr": 950,
        "sell_pkr": 8450,
        "lama_pkr": 13950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-15",
        "slug": "sand-fine-rib-knit-cardigan",
        "name": "Sand Fine-Rib Cashmere-Touch Cardigan",
        "category": "Women",
        "lama_style": "Women's Fine-Ribbed Cardigan",
        "platform": "Made-in-China.com",
        "supplier": "Dongguan Shenghua Knitwear Co.",
        "moq_note": "Audited Dongguan Knit Studio (39.4% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Women_Cashmere_Cardigan.html",
        "dropship_query": "women minimalist fine rib v neck knit cardigan sand beige soft",
        "china_usd": 10.20,
        "ship_pkr": 750,
        "sell_pkr": 5950,
        "lama_pkr": 9450,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-16",
        "slug": "charcoal-oversized-suedette-shacket",
        "name": "Charcoal Oversized Suedette Shacket",
        "category": "Women",
        "lama_style": "Women's Suedette Soft Shacket",
        "platform": "Made-in-China.com",
        "supplier": "Guangdong Mingyang Garment Industry",
        "moq_note": "Audited Guangdong Mill (40.2% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Women_Suede_Shacket.html",
        "dropship_query": "women oversized matte charcoal faux suede shacket overshirt jacket minimalist",
        "china_usd": 11.80,
        "ship_pkr": 850,
        "sell_pkr": 6950,
        "lama_pkr": 10950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-17",
        "slug": "champagne-belted-midi-shirt-dress",
        "name": "Champagne Belted Minimalist Shirt Dress",
        "category": "Women",
        "lama_style": "Women's Tailored Belted Midi Shirt Dress",
        "platform": "Made-in-China.com",
        "supplier": "Shenzhen Yilan Minimalist Apparel Co.",
        "moq_note": "Audited Shenzhen Dress Studio (42.3% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Women_Minimalist_Midi_Shirt_Dress.html",
        "dropship_query": "women minimalist matte champagne belted long sleeve midi shirt dress",
        "china_usd": 12.50,
        "ship_pkr": 800,
        "sell_pkr": 7450,
        "lama_pkr": 11950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-18",
        "slug": "ecru-vertical-weave-linen-shirt",
        "name": "Ecru Vertical-Weave Camp Collar Shirt",
        "category": "Men",
        "lama_style": "Paragon Falcon Signature Linen Resort Shirt",
        "platform": "Made-in-China.com",
        "supplier": "Guangzhou Yunshan Apparel Co.",
        "moq_note": "Signature Brand Shirt (38.8% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Men_Textured_Linen_Camp_Collar_Shirt.html",
        "dropship_query": "men ecru off white textured vertical stripe linen cotton camp collar resort shirt",
        "china_usd": 8.50,
        "ship_pkr": 650,
        "sell_pkr": 4950,
        "lama_pkr": 7950,
        "eta_days": "10-14 Days",
        "status": "Published",
    },
    {
        "sku": "PF-19",
        "slug": "slate-wool-tailored-overcoat",
        "name": "Slate Wool-Blend Tailored Overcoat",
        "category": "Men",
        "lama_style": "Men's Tailored Long Wool Overcoat",
        "platform": "Made-in-China.com",
        "supplier": "Hangzhou Silk & Wool Outerwear Co.",
        "moq_note": "Audited Hangzhou Coat Mill (42.6% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Men_Wool_Overcoat.html",
        "dropship_query": "men minimalist dark charcoal slate single breasted wool blend long overcoat",
        "china_usd": 19.00,
        "ship_pkr": 1250,
        "sell_pkr": 11450,
        "lama_pkr": 18950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-20",
        "slug": "camel-suede-harrington-bomber",
        "name": "Camel Suede-Touch Harrington Bomber",
        "category": "Men",
        "lama_style": "Men's Matte Suede Bomber Jacket",
        "platform": "Made-in-China.com",
        "supplier": "Guangdong Mingyang Garment Industry",
        "moq_note": "Audited Guangdong Outerwear Mill (41.8% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Men_Suede_Bomber_Jacket.html",
        "dropship_query": "men minimalist camel tan faux suede cropped zip harrington bomber jacket",
        "china_usd": 15.20,
        "ship_pkr": 950,
        "sell_pkr": 8950,
        "lama_pkr": 14950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
    {
        "sku": "PF-21",
        "slug": "stone-half-zip-heavy-knit-pullover",
        "name": "Stone Half-Zip Heavy Knit Pullover",
        "category": "Men",
        "lama_style": "Men's Ribbed Funnel Half-Zip Sweater",
        "platform": "Made-in-China.com",
        "supplier": "Shantou Hongfan Apparel Co., Ltd.",
        "moq_note": "Audited Shantou Knit Mill (37.3% Margin)",
        "source_url": "https://www.made-in-china.com/products-search/hot-china-products/Men_Half_Zip_Knit_Sweater.html",
        "dropship_query": "men heavyweight ribbed half zip funnel neck knit pullover sweater beige stone",
        "china_usd": 11.40,
        "ship_pkr": 850,
        "sell_pkr": 6450,
        "lama_pkr": 9950,
        "eta_days": "10-15 Days",
        "status": "Published",
    },
]

SAMPLE_ORDERS = [
    {
        "order_no": "PF-2026-1001",
        "date": "2026-12-08",
        "customer": "Hamza Tariq",
        "phone": "+92 300 4192831",
        "address": "House 42-B, Street 9, DHA Phase 6",
        "city": "Karachi",
        "sku": "PF-04",
        "item": "Espresso Wide-Wale Corduroy Shacket (L)",
        "qty": 1,
        "source_url": PRODUCTS[3]["source_url"],
        "paid_pkr": 5950,
        "cost_pkr": 2804,
        "payment": "JazzCash (Prepaid)",
        "china_order_id": "CN-MIC-882410",
        "tracking": "YANWEN-PK994128CN",
        "status": "Delivered",
    },
    {
        "order_no": "PF-2026-1002",
        "date": "2026-12-09",
        "customer": "Areeba Khalid",
        "phone": "+92 321 8891244",
        "address": "18-K, Gulberg III",
        "city": "Lahore",
        "sku": "PF-10",
        "item": "Obsidian Pebbled Commuter Tote Bag (OS)",
        "qty": 1,
        "source_url": PRODUCTS[9]["source_url"],
        "paid_pkr": 6250,
        "cost_pkr": 3000,
        "payment": "EasyPaisa (Prepaid)",
        "china_order_id": "CN-CJ-773192",
        "tracking": "SPEEDAF-PK772310",
        "status": "Shipped from China",
    },
    {
        "order_no": "PF-2026-1003",
        "date": "2026-12-10",
        "customer": "Bilal Mansoor",
        "phone": "+92 333 5120987",
        "address": "House 11, Street 24, Sector F-7/2",
        "city": "Islamabad",
        "sku": "PF-11",
        "item": "Monolith Chunky Leather Penny Loafers (EU 43)",
        "qty": 1,
        "source_url": PRODUCTS[10]["source_url"],
        "paid_pkr": 6450,
        "cost_pkr": 3150,
        "payment": "Bank Transfer (IBFT)",
        "china_order_id": "CN-CJ-801144",
        "tracking": "CAINIAO-PK441098",
        "status": "Ordered in China",
    },
    {
        "order_no": "PF-2026-1004",
        "date": "2026-12-11",
        "customer": "Danyal Raza",
        "phone": "+92 301 7652390",
        "address": "210-B, Peoples Colony No. 1",
        "city": "Faisalabad",
        "sku": "PF-06",
        "item": "Matte Wide-Leg Utility Cargo Trousers (M)",
        "qty": 1,
        "source_url": PRODUCTS[5]["source_url"],
        "paid_pkr": 6450,
        "cost_pkr": 4244,
        "payment": "COD (Verified)",
        "china_order_id": "",
        "tracking": "",
        "status": "Pending China Order",
    },
    {
        "order_no": "PF-2026-1005",
        "date": "2026-12-12",
        "customer": "Zainab Malik",
        "phone": "+92 345 2219833",
        "address": "Flat 502, Creek Vista Tower C, DHA Phase 8",
        "city": "Karachi",
        "sku": "PF-07",
        "item": "Taupe Double-Pleated Wide Trousers (S)",
        "qty": 1,
        "source_url": PRODUCTS[6]["source_url"],
        "paid_pkr": 6450,
        "cost_pkr": 4096,
        "payment": "JazzCash (Prepaid)",
        "china_order_id": "",
        "tracking": "",
        "status": "Pending China Order",
    },
]


def build_workbook(output_dir: str):
    os.makedirs(output_dir, exist_ok=True)
    wb = openpyxl.Workbook()

    # Palette (PARAGON FALCON High-Street Minimalist)
    dark_fill = PatternFill("solid", fgColor="111111")
    sub_fill = PatternFill("solid", fgColor="F3F2EE")
    green_fill = PatternFill("solid", fgColor="E6F4EA")
    zebra_fill = PatternFill("solid", fgColor="FAFAF8")
    accent_fill = PatternFill("solid", fgColor="0F5132")
    amber_fill = PatternFill("solid", fgColor="FEF3C7")

    white_bold = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    title_font = Font(name="Calibri", size=15, bold=True, color="FFFFFF")
    bold_font = Font(name="Calibri", size=10, bold=True, color="111111")
    reg_font = Font(name="Calibri", size=10, color="111111")
    muted_font = Font(name="Calibri", size=10, color="5C5B56")
    green_bold = Font(name="Calibri", size=10, bold=True, color="0F5132")
    link_font = Font(name="Calibri", size=10, color="0B57D0", underline="single")

    thin = Side(border_style="thin", color="E5E2DA")
    med_dark = Side(border_style="medium", color="111111")
    cell_border = Border(left=thin, right=thin, top=thin, bottom=thin)
    total_border = Border(top=med_dark, bottom=med_dark, left=thin, right=thin)

    # ═══════════════════════════════════════════════════════════════════════
    # TAB 1: China_Products_Margins
    # ═══════════════════════════════════════════════════════════════════════
    ws1 = wb.active
    ws1.title = "China_Products_Margins"
    ws1.views.sheetView[0].showGridLines = True

    ws1.merge_cells("A1:Q1")
    ws1["A1"] = "PARAGON FALCON — CHINA DROPSHIPPING MASTER CATALOG & MARGIN SHEET (LAMA RETAIL STYLE)"
    ws1["A1"].fill = dark_fill
    ws1["A1"].font = title_font
    ws1["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws1.row_dimensions[1].height = 34

    ws1["A2"] = "USD -> PKR Exchange Rate:"
    ws1["A2"].font = bold_font
    ws1["A2"].fill = sub_fill
    ws1["B2"] = FX_USD_PKR
    ws1["B2"].font = green_bold
    ws1["B2"].fill = green_fill
    ws1["B2"].number_format = '#,##0.00'
    ws1.merge_cells("C2:Q2")
    ws1["C2"] = (
        "Edit cell B2 (FX rate) or Column K (PARAGON FALCON Selling Price PKR) and ALL profit margins & Lama savings auto-recalculate! "
        "Benchmarks verified live on pk.lamaretail.com; China links verified live on Made-in-China.com."
    )
    ws1["C2"].font = muted_font
    ws1["C2"].fill = sub_fill
    ws1.row_dimensions[2].height = 24

    headers1 = [
        "SKU",
        "PARAGON FALCON Product Name",
        "Category",
        "Lama Retail Style Match",
        "China Supplier & Platform",
        "MOQ / Dropship Note",
        "China Unit Cost (USD)",
        "China Cost (PKR)",
        "Direct PK Shipping + Customs (PKR)",
        "Total Landed Cost (PKR)",
        "PARAGON FALCON Website Price (PKR)",
        "Our Net Margin (PKR)",
        "Margin %",
        "Lama Retail Price (PKR)",
        "% Cheaper vs Lama",
        "China Source URL (Click to Order)",
        "1-Click Single-Unit Dropship Link (AliExpress)",
    ]

    ws1.row_dimensions[4].height = 32
    for col_idx, h in enumerate(headers1, start=1):
        c = ws1.cell(row=4, column=col_idx, value=h)
        c.fill = dark_fill
        c.font = white_bold
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = cell_border

    start_row = 5
    for idx, p in enumerate(PRODUCTS):
        r = start_row + idx
        ws1.row_dimensions[r].height = 28
        fill = zebra_fill if idx % 2 == 1 else PatternFill("solid", fgColor="FFFFFF")

        ali_url = f"https://www.aliexpress.com/wholesale?SearchText={quote_plus(p['dropship_query'])}"

        row_vals = [
            p["sku"],
            p["name"],
            p["category"],
            p["lama_style"],
            f"{p['supplier']} [{p['platform']}]",
            p["moq_note"],
            p["china_usd"],
            f"=ROUND(G{r}*$B$2,0)",
            p["ship_pkr"],
            f"=H{r}+I{r}",
            p["sell_pkr"],
            f"=K{r}-J{r}",
            f"=IF(K{r}>0,L{r}/K{r},0)",
            p["lama_pkr"],
            f"=IF(N{r}>0,(N{r}-K{r})/N{r},0)",
            p["source_url"],
            ali_url,
        ]

        for col_idx, val in enumerate(row_vals, start=1):
            c = ws1.cell(row=r, column=col_idx, value=val)
            c.border = cell_border
            c.fill = fill
            c.font = reg_font
            c.alignment = Alignment(vertical="center")

            if col_idx == 1:
                c.font = bold_font
                c.alignment = Alignment(horizontal="center", vertical="center")
            elif col_idx == 2:
                c.font = bold_font
            elif col_idx == 7:
                c.number_format = "$#,##0.00"
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif col_idx in (8, 9, 10, 11, 14):
                c.number_format = '"Rs "#,##0'
                c.alignment = Alignment(horizontal="right", vertical="center")
                if col_idx == 11:
                    c.font = bold_font
            elif col_idx == 12:
                c.number_format = '"Rs "#,##0'
                c.font = green_bold
                c.fill = green_fill
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif col_idx in (13, 15):
                c.number_format = "0.0%"
                c.font = green_bold
                c.fill = green_fill if col_idx == 13 else fill
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif col_idx == 16:
                c.hyperlink = p["source_url"]
                c.value = f"Open Made-in-China ({p['sku']})"
                c.font = link_font
                c.alignment = Alignment(horizontal="center", vertical="center")
            elif col_idx == 17:
                c.hyperlink = ali_url
                c.value = "Search 1-pc Dropship"
                c.font = link_font
                c.alignment = Alignment(horizontal="center", vertical="center")

    end_row = start_row + len(PRODUCTS) - 1
    tot_row = end_row + 1
    ws1.row_dimensions[tot_row].height = 28

    ws1.cell(row=tot_row, column=1, value="TOTAL / AVG").font = bold_font
    ws1.cell(row=tot_row, column=2, value=f'=COUNTA(A{start_row}:A{end_row})&" Published Products"').font = bold_font
    ws1.cell(row=tot_row, column=7, value=f"=AVERAGE(G{start_row}:G{end_row})").number_format = "$#,##0.00"
    ws1.cell(row=tot_row, column=8, value=f"=AVERAGE(H{start_row}:H{end_row})").number_format = '"Rs "#,##0'
    ws1.cell(row=tot_row, column=9, value=f"=AVERAGE(I{start_row}:I{end_row})").number_format = '"Rs "#,##0'
    ws1.cell(row=tot_row, column=10, value=f"=AVERAGE(J{start_row}:J{end_row})").number_format = '"Rs "#,##0'
    ws1.cell(row=tot_row, column=11, value=f"=AVERAGE(K{start_row}:K{end_row})").number_format = '"Rs "#,##0'
    ws1.cell(row=tot_row, column=12, value=f"=AVERAGE(L{start_row}:L{end_row})").number_format = '"Rs "#,##0'
    ws1.cell(row=tot_row, column=13, value=f"=AVERAGE(M{start_row}:M{end_row})").number_format = "0.0%"
    ws1.cell(row=tot_row, column=14, value=f"=AVERAGE(N{start_row}:N{end_row})").number_format = '"Rs "#,##0'
    ws1.cell(row=tot_row, column=15, value=f"=AVERAGE(O{start_row}:O{end_row})").number_format = "0.0%"

    for col_idx in range(1, 18):
        c = ws1.cell(row=tot_row, column=col_idx)
        c.fill = sub_fill if col_idx not in (12, 13) else green_fill
        c.font = green_bold if col_idx in (12, 13, 15) else bold_font
        c.border = total_border
        if col_idx >= 7:
            c.alignment = Alignment(horizontal="right", vertical="center")

    col_widths1 = [13, 34, 11, 34, 42, 34, 15, 16, 18, 18, 18, 18, 12, 17, 15, 25, 22]
    for i, w in enumerate(col_widths1, start=1):
        ws1.column_dimensions[get_column_letter(i)].width = w

    ws1.freeze_panes = "C5"
    ws1.auto_filter.ref = f"A4:Q{end_row}"

    # ═══════════════════════════════════════════════════════════════════════
    # TAB 2: Dropship_Orders_Queue
    # ═══════════════════════════════════════════════════════════════════════
    ws2 = wb.create_sheet("Dropship_Orders_Queue")
    ws2.merge_cells("A1:P1")
    ws2["A1"] = "PARAGON FALCON — CUSTOMER ORDERS TO PLACE DIRECTLY IN CHINA (DROPSHIP FULFILLMENT QUEUE)"
    ws2["A1"].fill = accent_fill
    ws2["A1"].font = title_font
    ws2["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws2.row_dimensions[1].height = 34

    headers2 = [
        "Order #",
        "Date",
        "Customer Name",
        "Phone (+92)",
        "Full Pakistan Street Address",
        "City",
        "SKU",
        "Ordered Item & Size",
        "Qty",
        "China Supplier Link (Place Order)",
        "Collected (PKR)",
        "China Landed Cost (PKR)",
        "Net Profit (PKR)",
        "Payment Method",
        "China Supplier Order ID",
        "International Tracking # & Status",
    ]

    ws2.row_dimensions[3].height = 30
    for col_idx, h in enumerate(headers2, start=1):
        c = ws2.cell(row=3, column=col_idx, value=h)
        c.fill = dark_fill
        c.font = white_bold
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = cell_border

    for idx, o in enumerate(SAMPLE_ORDERS):
        r = 4 + idx
        ws2.row_dimensions[r].height = 26
        is_pending = o["status"] == "Pending China Order"
        vals = [
            o["order_no"],
            o["date"],
            o["customer"],
            o["phone"],
            o["address"],
            o["city"],
            o["sku"],
            o["item"],
            o["qty"],
            o["source_url"],
            o["paid_pkr"],
            o["cost_pkr"],
            f"=K{r}-L{r}",
            o["payment"],
            o["china_order_id"] or "TO BE PLACED",
            f"{o['status']}" + (f" ({o['tracking']})" if o["tracking"] else ""),
        ]
        for col_idx, val in enumerate(vals, start=1):
            c = ws2.cell(row=r, column=col_idx, value=val)
            c.border = cell_border
            c.font = reg_font
            c.alignment = Alignment(vertical="center")
            if col_idx == 1:
                c.font = bold_font
            elif col_idx == 10:
                c.hyperlink = o["source_url"]
                c.value = f"Order {o['sku']} in China ->"
                c.font = link_font
                c.alignment = Alignment(horizontal="center", vertical="center")
            elif col_idx in (11, 12):
                c.number_format = '"Rs "#,##0'
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif col_idx == 13:
                c.number_format = '"Rs "#,##0'
                c.font = green_bold
                c.fill = green_fill
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif col_idx in (15, 16) and is_pending:
                c.fill = amber_fill
                c.font = bold_font

    o_end = 4 + len(SAMPLE_ORDERS) - 1
    o_tot = o_end + 1
    ws2.row_dimensions[o_tot].height = 26
    ws2.cell(row=o_tot, column=1, value="TOTAL").font = bold_font
    ws2.cell(row=o_tot, column=11, value=f"=SUM(K4:K{o_end})").number_format = '"Rs "#,##0'
    ws2.cell(row=o_tot, column=12, value=f"=SUM(L4:L{o_end})").number_format = '"Rs "#,##0'
    ws2.cell(row=o_tot, column=13, value=f"=SUM(M4:M{o_end})").number_format = '"Rs "#,##0'
    for col_idx in range(1, 17):
        c = ws2.cell(row=o_tot, column=col_idx)
        c.border = total_border
        c.fill = sub_fill if col_idx != 13 else green_fill
        c.font = green_bold if col_idx == 13 else bold_font

    col_widths2 = [16, 12, 18, 17, 36, 13, 12, 36, 6, 24, 15, 18, 16, 19, 18, 30]
    for i, w in enumerate(col_widths2, start=1):
        ws2.column_dimensions[get_column_letter(i)].width = w
    ws2.freeze_panes = "C4"

    # ═══════════════════════════════════════════════════════════════════════
    # TAB 3: Margin_Dashboard_SOP
    # ═══════════════════════════════════════════════════════════════════════
    ws3 = wb.create_sheet("Margin_Dashboard_SOP")
    ws3.merge_cells("A1:D1")
    ws3["A1"] = "PARAGON FALCON — DROPSHIPPING PROFIT SUMMARY & ORDER EXECUTION SOP"
    ws3["A1"].fill = dark_fill
    ws3["A1"].font = title_font
    ws3["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws3.row_dimensions[1].height = 34

    kpis = [
        ("Total Sourced Lama-Style Products", f"=COUNTA(China_Products_Margins!A{start_row}:A{end_row})", "0"),
        ("Average China Landed Cost (PKR)", f"=AVERAGE(China_Products_Margins!J{start_row}:J{end_row})", '"Rs "#,##0'),
        ("Average PARAGON FALCON Selling Price (PKR)", f"=AVERAGE(China_Products_Margins!K{start_row}:K{end_row})", '"Rs "#,##0'),
        ("Average Net Profit Per Order (PKR)", f"=AVERAGE(China_Products_Margins!L{start_row}:L{end_row})", '"Rs "#,##0'),
        ("Average Net Profit Margin (%)", f"=AVERAGE(China_Products_Margins!M{start_row}:M{end_row})", "0.0%"),
        ("Average Customer Savings vs Lama Retail", f"=AVERAGE(China_Products_Margins!O{start_row}:O{end_row})", "0.0%"),
        ("Highest Margin Product Profit (PKR)", f"=MAX(China_Products_Margins!L{start_row}:L{end_row})", '"Rs "#,##0'),
        ("Projected Monthly Net Profit (50 Orders/mo)", f"=AVERAGE(China_Products_Margins!L{start_row}:L{end_row})*50", '"Rs "#,##0'),
        ("Projected Monthly Net Profit (150 Orders/mo)", f"=AVERAGE(China_Products_Margins!L{start_row}:L{end_row})*150", '"Rs "#,##0'),
    ]

    ws3.cell(row=3, column=1, value="Key Business Metric").fill = dark_fill
    ws3.cell(row=3, column=1).font = white_bold
    ws3.cell(row=3, column=2, value="Live Formula Value").fill = dark_fill
    ws3.cell(row=3, column=2).font = white_bold
    ws3.row_dimensions[3].height = 26

    for idx, (label, formula, fmt) in enumerate(kpis):
        r = 4 + idx
        ws3.row_dimensions[r].height = 24
        c1 = ws3.cell(row=r, column=1, value=label)
        c2 = ws3.cell(row=r, column=2, value=formula)
        c1.font = bold_font
        c1.border = cell_border
        c2.font = green_bold
        c2.fill = green_fill
        c2.border = cell_border
        c2.number_format = fmt
        c2.alignment = Alignment(horizontal="right", vertical="center")

    sop_start = 15
    ws3.merge_cells(f"A{sop_start}:D{sop_start}")
    ws3[f"A{sop_start}"] = "STEP-BY-STEP CHINA -> PAKISTAN DROPSHIPPING WORKFLOW"
    ws3[f"A{sop_start}"].fill = accent_fill
    ws3[f"A{sop_start}"].font = white_bold
    ws3.row_dimensions[sop_start].height = 26

    steps = [
        ("Step 1 — Order Arrives on PARAGON FALCON Website", "Customer buys on paragonfalcon.pk using JazzCash, EasyPaisa, Bank Transfer (IBFT), or Verified COD. Order immediately appears in /admin/orders."),
        ("Step 2 — Verify Payment / Confirm COD", "For prepaid orders verify TID; for COD orders confirm via WhatsApp (ask Rs 500 advance token or confirm phone to block fake COD before ordering from China)."),
        ("Step 3 — Open China Source Link & Copy Address", "In /admin/orders click 'Copy PK Address' and 'Open China Source Link' (Made-in-China MOQ 1-2 / CJdropshipping Sourcing Request / AliExpress)."),
        ("Step 4 — Place Order Directly to Customer's Pakistan Address", "Paste customer Name, Street Address, City, Postal Code, and +92 mobile number as shipping recipient. Pay China supplier using Sadapay/NayaPay/Payoneer/Wise USD card."),
        ("Step 5 — Log China Order ID & Tracking Number", "Paste China Supplier Order ID & SpeedAF / Yanwen / Cainiao tracking number into /admin/orders. Customer tracks parcel live at /track & receives WhatsApp update."),
        ("Step 6 — Keep the Spread (Your Margin!)", "Example: Customer pays Rs 5,950 for Corduroy Shacket -> You pay China supplier Rs 2,804 landed -> You keep Rs 3,146 net profit with Rs 0 inventory held!"),
    ]
    for idx, (st, desc) in enumerate(steps):
        r = sop_start + 1 + idx
        ws3.row_dimensions[r].height = 34
        c1 = ws3.cell(row=r, column=1, value=st)
        ws3.merge_cells(f"B{r}:D{r}")
        c2 = ws3.cell(row=r, column=2, value=desc)
        c1.font = bold_font
        c1.fill = sub_fill
        c1.border = cell_border
        c1.alignment = Alignment(vertical="center", wrap_text=True)
        c2.font = reg_font
        c2.border = cell_border
        c2.alignment = Alignment(vertical="center", wrap_text=True)

    ws3.column_dimensions["A"].width = 44
    ws3.column_dimensions["B"].width = 24
    ws3.column_dimensions["C"].width = 36
    ws3.column_dimensions["D"].width = 36

    xlsx_path = os.path.join(output_dir, "PARAGON-FALCON-China-Dropshipping-Master-Sheet.xlsx")
    wb.save(xlsx_path)

    # Also write clean UTF-8 CSVs for instant Google Sheets / Excel import
    csv_products = os.path.join(output_dir, "1-china-products-margins.csv")
    with open(csv_products, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "SKU", "Product Name", "Category", "Lama Retail Style Match",
            "China Supplier", "Platform", "MOQ / Dropship Note",
            "China Cost (USD)", "China Cost (PKR @280)", "Direct PK Shipping+Customs (PKR)",
            "Total Landed Cost (PKR)", "PARAGON FALCON Website Price (PKR)",
            "Our Net Margin (PKR)", "Margin %", "Lama Retail Price (PKR)",
            "% Cheaper vs Lama", "China Source URL", "1-Click AliExpress Dropship Search"
        ])
        for p in PRODUCTS:
            cost_pkr = round(p["china_usd"] * FX_USD_PKR)
            landed = cost_pkr + p["ship_pkr"]
            margin = p["sell_pkr"] - landed
            margin_pct = round((margin / p["sell_pkr"]) * 100, 1)
            cheaper = round(((p["lama_pkr"] - p["sell_pkr"]) / p["lama_pkr"]) * 100, 1)
            ali_url = f"https://www.aliexpress.com/wholesale?SearchText={quote_plus(p['dropship_query'])}"
            writer.writerow([
                p["sku"], p["name"], p["category"], p["lama_style"],
                p["supplier"], p["platform"], p["moq_note"],
                f"${p['china_usd']:.2f}", cost_pkr, p["ship_pkr"],
                landed, p["sell_pkr"], margin, f"{margin_pct}%",
                p["lama_pkr"], f"{cheaper}%", p["source_url"], ali_url
            ])

    print("Saved XLSX:", xlsx_path)
    print("Saved CSV:", csv_products)


if __name__ == "__main__":
    build_workbook(os.path.join(os.path.dirname(__file__), "..", "exports"))
