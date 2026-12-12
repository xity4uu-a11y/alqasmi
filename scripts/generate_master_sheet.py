import csv
import os
from urllib.parse import quote_plus
import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

FX_USD_PKR = 280

PRODUCTS = [
    {
        "sku": "PF-01",
        "slug": "ivory-double-faced-wool-trench",
        "name": "Ivory Double-Faced Wool-Cashmere Trench Coat",
        "category": "Women",
        "luxury_ref": "Loro Piana / Max Mara Double-Faced Wool Trench",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $58 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=women+double+faced+wool+cashmere+belted+long+trench+coat+ivory&minOrderQty=1",
        "dropship_query": "double faced wool cashmere belted long trench coat luxury ivory",
        "china_usd": 58.00,
        "ship_pkr": 5350,
        "sell_pkr": 42500,
        "ref_pkr": 78000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-02",
        "slug": "espresso-structured-wool-blazer",
        "name": "Espresso Structured Tailored Wool Blazer",
        "category": "Women",
        "luxury_ref": "The Row / Saint Laurent Architectural Blazer",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Hangzhou Sartorial Tailoring Studio (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $44 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=women+luxury+espresso+brown+virgin+wool+tailored+single+breasted+blazer&minOrderQty=1",
        "dropship_query": "luxury tailored virgin wool structured blazer brown minimalist",
        "china_usd": 44.00,
        "ship_pkr": 4900,
        "sell_pkr": 32500,
        "ref_pkr": 62000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-03",
        "slug": "champagne-silk-crepe-shirt-dress",
        "name": "Champagne Silk-Crepe Belted Midi Dress",
        "category": "Women",
        "luxury_ref": "The Row / Loro Piana Fluid Evening Dress",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Suzhou Fine Silk & Crepe Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $33 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=women+mulberry+silk+crepe+belted+minimalist+midi+shirt+dress+champagne&minOrderQty=1",
        "dropship_query": "silk crepe minimalist belted midi shirt dress luxury champagne",
        "china_usd": 33.00,
        "ship_pkr": 3800,
        "sell_pkr": 24500,
        "ref_pkr": 48000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-04",
        "slug": "sand-cashmere-rib-cardigan",
        "name": "Sand Fine-Rib Cashmere-Blend Cardigan",
        "category": "Women",
        "luxury_ref": "Brunello Cucinelli / Loro Piana Featherweight Knit",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Ordos & Tongxiang Fine Knit House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $30 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=women+cashmere+merino+fine+rib+luxury+button+cardigan+sand+beige&minOrderQty=1",
        "dropship_query": "cashmere merino fine rib button cardigan luxury sand oatmeal",
        "china_usd": 30.00,
        "ship_pkr": 3750,
        "sell_pkr": 22500,
        "ref_pkr": 44000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-05",
        "slug": "charcoal-velour-suede-shacket",
        "name": "Charcoal Oversized Velour-Suede Shacket",
        "category": "Women",
        "luxury_ref": "Prada / Khaite Matte Velour-Suede Overshirt",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Guangzhou Huadu Suede & Leather Studio (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $39 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=women+luxury+charcoal+matte+velour+suede+oversized+shirt+jacket&minOrderQty=1",
        "dropship_query": "luxury matte suede oversized shacket jacket women charcoal",
        "china_usd": 39.00,
        "ship_pkr": 4500,
        "sell_pkr": 28500,
        "ref_pkr": 54000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-06",
        "slug": "taupe-pleated-wide-trousers",
        "name": "Taupe Double-Pleated Italian-Drape Trousers",
        "category": "Women",
        "luxury_ref": "The Row / Toteme Elongated Wool Trouser",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Dongguan Sartorial Trouser Workshop (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $24 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=women+luxury+high+waist+double+pleated+wide+leg+wool+blend+trousers+taupe&minOrderQty=1",
        "dropship_query": "high waist double pleated wide leg tailored wool blend trousers taupe",
        "china_usd": 24.00,
        "ship_pkr": 3500,
        "sell_pkr": 18500,
        "ref_pkr": 36000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-07",
        "slug": "cognac-calfskin-resort-slides",
        "name": "Cognac Full-Grain Calfskin Atelier Slides (Chappal)",
        "category": "Women",
        "luxury_ref": "Hermes Oran / The Row Sculpted Calfskin Slides",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $27 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=women+genuine+full+grain+calfskin+leather+luxury+resort+flat+slides+cognac&minOrderQty=1",
        "dropship_query": "women genuine calfskin leather hand stitched flat resort slides sandals cognac",
        "china_usd": 27.00,
        "ship_pkr": 3600,
        "sell_pkr": 19500,
        "ref_pkr": 38000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-08",
        "slug": "18k-gold-herringbone-necklace",
        "name": "18K PVD Gold Fluid Herringbone Necklace",
        "category": "Women",
        "luxury_ref": "Cartier / Mejuri Waterproof 18K Collarbone Chain",
        "platform": "Shenzhen Shuibei MOQ-1 Jewelry",
        "supplier": "Shenzhen Shuibei Vacuum PVD Fine Jewelry House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $15 single-piece price (56.2% Net Margin)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=18k+vacuum+PVD+gold+waterproof+flat+herringbone+snake+chain+necklace+luxury&minOrderQty=1",
        "dropship_query": "18k PVD gold waterproof flat herringbone snake chain necklace 316L",
        "china_usd": 15.00,
        "ship_pkr": 2150,
        "sell_pkr": 14500,
        "ref_pkr": 28000,
        "eta_days": "5-8 Days Air",
    },
    {
        "sku": "PF-09",
        "slug": "slate-double-faced-wool-overcoat",
        "name": "Slate Double-Faced Wool-Cashmere Overcoat",
        "category": "Men",
        "luxury_ref": "Loro Piana / Tom Ford Sartorial Overcoat",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $61 single-piece price (Rs 21,970 Profit)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+double+faced+wool+cashmere+tailored+long+overcoat+charcoal&minOrderQty=1",
        "dropship_query": "men luxury double faced wool cashmere tailored single breasted overcoat charcoal",
        "china_usd": 61.00,
        "ship_pkr": 5450,
        "sell_pkr": 44500,
        "ref_pkr": 82000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-10",
        "slug": "camel-velour-suede-harrington-bomber",
        "name": "Camel Velour-Suede Harrington Bomber",
        "category": "Men",
        "luxury_ref": "Tom Ford / Brunello Cucinelli Suede Blouson",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Guangzhou Huadu Suede & Leather Studio (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $47 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+camel+suede+zip+harrington+blouson+bomber+jacket&minOrderQty=1",
        "dropship_query": "men luxury camel suede harrington zip bomber jacket minimalist",
        "china_usd": 47.00,
        "ship_pkr": 5200,
        "sell_pkr": 34500,
        "ref_pkr": 65000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-11",
        "slug": "ecru-linen-silk-camp-shirt",
        "name": "Ecru Italian-Weave Linen-Silk Camp Shirt",
        "category": "Men",
        "luxury_ref": "Loro Piana / Zegna Riviera Resort Shirt",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Suzhou & Hangzhou Fine Shirting Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $21 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+vertical+textured+linen+silk+blend+camp+collar+resort+shirt+ecru&minOrderQty=1",
        "dropship_query": "men textured vertical weave linen camp collar luxury resort shirt cream",
        "china_usd": 21.00,
        "ship_pkr": 3100,
        "sell_pkr": 16500,
        "ref_pkr": 32000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-12",
        "slug": "stone-cashmere-merino-half-zip",
        "name": "Stone Heavy-Gauge Cashmere-Merino Half-Zip",
        "category": "Men",
        "luxury_ref": "Brunello Cucinelli / Loro Piana Ribbed Half-Zip",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Ordos & Tongxiang Fine Knit House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $33 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+heavy+ribbed+cashmere+merino+wool+half+zip+funnel+neck+sweater&minOrderQty=1",
        "dropship_query": "men heavy ribbed cashmere merino wool half zip knit pullover beige stone",
        "china_usd": 33.00,
        "ship_pkr": 4000,
        "sell_pkr": 24500,
        "ref_pkr": 46000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-13",
        "slug": "noir-silk-knit-resort-polo",
        "name": "Noir Open-Collar Silk-Knit Resort Polo",
        "category": "Men",
        "luxury_ref": "Zegna / Tom Ford Buttonless Silk-Knit Polo",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Shantou Fine Flat-Knit Studio (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $23 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+open+collar+knitted+silk+cotton+waffle+polo+shirt+black&minOrderQty=1",
        "dropship_query": "men luxury open collar textured knitted resort polo shirt black",
        "china_usd": 23.00,
        "ship_pkr": 3200,
        "sell_pkr": 17500,
        "ref_pkr": 34000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-14",
        "slug": "sand-suede-walk-loafers",
        "name": "Sand-Taupe Water-Repellent Suede Loafers",
        "category": "Men",
        "luxury_ref": "Loro Piana Summer Walk Unlined Suede Loafer",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $36 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+genuine+suede+slip+on+summer+walk+loafers+white+rubber+sole&minOrderQty=1",
        "dropship_query": "men luxury water repellent suede slip on loafers white sole sand taupe",
        "china_usd": 36.00,
        "ship_pkr": 4450,
        "sell_pkr": 26500,
        "ref_pkr": 52000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-15",
        "slug": "espresso-calfskin-atelier-slides",
        "name": "Espresso Hand-Stitched Calfskin Slides (Chappal)",
        "category": "Men",
        "luxury_ref": "Hermes Izmir Architectural Calfskin Chappal",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $29 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+genuine+full+grain+calfskin+leather+H+strap+sandals+slides+brown&minOrderQty=1",
        "dropship_query": "men genuine calfskin leather hand stitched luxury flat slides sandals espresso",
        "china_usd": 29.00,
        "ship_pkr": 3800,
        "sell_pkr": 21500,
        "ref_pkr": 42000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-16",
        "slug": "18k-gold-falcon-medallion-necklace",
        "name": "18K PVD Gold Falcon Medallion Necklace",
        "category": "Men",
        "luxury_ref": "Tom Ford / Cartier Men's Architectural Medallion",
        "platform": "Shenzhen Shuibei MOQ-1 Jewelry",
        "supplier": "Shenzhen Shuibei Vacuum PVD Fine Jewelry House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $17 single-piece price (55.1% Net Margin)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=men+luxury+18k+vacuum+PVD+gold+architectural+octagonal+pendant+box+chain+necklace&minOrderQty=1",
        "dropship_query": "men 18k PVD gold waterproof box chain octagonal medallion pendant necklace",
        "china_usd": 17.00,
        "ship_pkr": 2200,
        "sell_pkr": 15500,
        "ref_pkr": 30000,
        "eta_days": "5-8 Days Air",
    },
    {
        "sku": "PF-17",
        "slug": "espresso-intrecciato-calfskin-weekender",
        "name": "Espresso Intrecciato Calfskin Weekender Bag",
        "category": "Objects & Jewelry",
        "luxury_ref": "Bottega Veneta Hand-Woven Intrecciato Duffel",
        "platform": "Guangzhou Baiyun MOQ-1 Leather",
        "supplier": "Guangzhou Baiyun Master Leather Goods Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $68 single-piece price (Rs 23,660 Profit)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=luxury+woven+intrecciato+genuine+calfskin+leather+weekender+duffel+travel+bag+brown&minOrderQty=1",
        "dropship_query": "hand woven genuine calfskin leather weekender duffel travel bag espresso",
        "china_usd": 68.00,
        "ship_pkr": 5800,
        "sell_pkr": 48500,
        "ref_pkr": 98000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-18",
        "slug": "monolith-calfskin-penny-loafers",
        "name": "Monolith Full-Grain Calfskin Penny Loafers",
        "category": "Objects & Jewelry",
        "luxury_ref": "Prada Monolith / Saint Laurent Box Calf Loafer",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Wenzhou Bench-Made Calfskin Footwear Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $38 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=luxury+full+grain+calfskin+leather+chunky+monolith+penny+loafers+black&minOrderQty=1",
        "dropship_query": "genuine full grain leather chunky sole minimalist penny loafers black",
        "china_usd": 38.00,
        "ship_pkr": 4550,
        "sell_pkr": 27500,
        "ref_pkr": 54000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-19",
        "slug": "oatmeal-cashmere-wool-atelier-cap",
        "name": "Oatmeal Brushed Cashmere-Wool Atelier Cap",
        "category": "Objects & Jewelry",
        "luxury_ref": "Loro Piana Storm-System Cashmere 6-Panel Cap",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Tongxiang Atelier Cashmere & Wool House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $16 single-piece price (49.8% Net Margin)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=luxury+brushed+cashmere+wool+plain+logo+free+6+panel+baseball+cap+oatmeal&minOrderQty=1",
        "dropship_query": "luxury brushed cashmere wool minimalist logo free baseball cap beige oatmeal",
        "china_usd": 16.00,
        "ship_pkr": 2300,
        "sell_pkr": 13500,
        "ref_pkr": 26000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-20",
        "slug": "sterling-black-onyx-pendant-chain",
        "name": "925 Sterling & Black Onyx Pendant Chain",
        "category": "Objects & Jewelry",
        "luxury_ref": "Cartier / Bottega Sterling Silver & Onyx Pendant",
        "platform": "Shenzhen Shuibei MOQ-1 Jewelry",
        "supplier": "Shenzhen Shuibei Fine Silver & Gemstone Studio (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $22 single-piece price (54.5% Net Margin)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=925+sterling+silver+natural+black+onyx+rectangular+pendant+box+chain+necklace+luxury&minOrderQty=1",
        "dropship_query": "925 sterling silver black onyx rectangular pendant box chain minimalist necklace",
        "china_usd": 22.00,
        "ship_pkr": 2250,
        "sell_pkr": 18500,
        "ref_pkr": 36000,
        "eta_days": "5-8 Days Air",
    },
    {
        "sku": "PF-21",
        "slug": "obsidian-calfskin-architectural-tote",
        "name": "Obsidian Pebbled Calfskin Architectural Tote",
        "category": "Objects & Jewelry",
        "luxury_ref": "The Row / Saint Laurent Vertical Calfskin Tote",
        "platform": "Guangzhou Baiyun MOQ-1 Leather",
        "supplier": "Guangzhou Baiyun Master Leather Goods Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $46 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=luxury+genuine+pebbled+calfskin+leather+vertical+structured+minimalist+tote+bag+black&minOrderQty=1",
        "dropship_query": "genuine pebbled calfskin leather minimalist vertical structured tote bag black",
        "china_usd": 46.00,
        "ship_pkr": 5200,
        "sell_pkr": 34500,
        "ref_pkr": 68000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-22",
        "slug": "obsidian-450gsm-atelier-hoodie",
        "name": "Washed Onyx 450GSM Heavy-Loopback Hoodie",
        "category": "Objects & Jewelry",
        "luxury_ref": "Fear of God / Prada Heavyweight Travel Hoodie",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Hangzhou Heavyweight Luxury Jersey House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $26 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=luxury+450gsm+heavyweight+enzyme+washed+boxy+hoodie+no+drawstring&minOrderQty=1",
        "dropship_query": "luxury 450gsm heavyweight charcoal washed boxy hoodie minimalist",
        "china_usd": 26.00,
        "ship_pkr": 3600,
        "sell_pkr": 19500,
        "ref_pkr": 36000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-23",
        "slug": "espresso-wide-wale-corduroy-overshirt",
        "name": "Espresso Wide-Wale Corduroy Overshirt",
        "category": "Objects & Jewelry",
        "luxury_ref": "Brunello Cucinelli / Zegna Heavy Corduroy Overshirt",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Guangzhou Sartorial Outerwear Atelier (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $31 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=luxury+8+wale+heavy+cotton+corduroy+overshirt+jacket+espresso+brown&minOrderQty=1",
        "dropship_query": "heavyweight 8 wale espresso brown cotton corduroy overshirt luxury",
        "china_usd": 31.00,
        "ship_pkr": 4000,
        "sell_pkr": 22500,
        "ref_pkr": 42000,
        "eta_days": "6-9 Days Air",
    },
    {
        "sku": "PF-24",
        "slug": "ecru-fisherman-merino-knit",
        "name": "Ecru Fisherman-Rib Merino-Cotton Knit",
        "category": "Objects & Jewelry",
        "luxury_ref": "The Row / Loro Piana 5-Gauge Fisherman Knit",
        "platform": "Alibaba Ready-to-Ship (MOQ 1)",
        "supplier": "Ordos & Tongxiang Fine Knit House (MOQ 1)",
        "moq_note": "TRUE MOQ 1 — Fixed $29 single-piece price (No bulk required)",
        "source_url": "https://www.alibaba.com/trade/search?SearchText=luxury+chunky+fisherman+rib+merino+cotton+knit+sweater+ecru+cream&minOrderQty=1",
        "dropship_query": "chunky fisherman rib heavy merino cotton sweater luxury cream ecru",
        "china_usd": 29.00,
        "ship_pkr": 4000,
        "sell_pkr": 21500,
        "ref_pkr": 40000,
        "eta_days": "6-9 Days Air",
    },
]

SAMPLE_ORDERS = [
    {
        "order_no": "PF-2026-2001",
        "date": "2026-12-09",
        "customer": "Shahzeb Tiwana",
        "phone": "+92 300 8421190",
        "address": "House 19-A, Street 4, DHA Phase 6",
        "city": "Lahore",
        "sku": "PF-09",
        "item": "Slate Double-Faced Wool-Cashmere Overcoat (L)",
        "qty": 1,
        "source_url": PRODUCTS[8]["source_url"],
        "paid_pkr": 44500,
        "cost_pkr": 22530,
        "payment": "Private IBFT (Prepaid)",
        "china_order_id": "MOQ1-TX-90214",
        "tracking": "DHL-PK-88410294",
        "status": "Delivered",
    },
    {
        "order_no": "PF-2026-2002",
        "date": "2026-12-10",
        "customer": "Mahira Mansoor",
        "phone": "+92 321 4490812",
        "address": "Villa 7, Khayaban-e-Hilal, DHA Phase 6",
        "city": "Karachi",
        "sku": "PF-01",
        "item": "Ivory Wool-Cashmere Trench (S) + Cognac Slides (EU 38)",
        "qty": 2,
        "source_url": PRODUCTS[0]["source_url"],
        "paid_pkr": 62000,
        "cost_pkr": 32750,
        "payment": "Private IBFT (Prepaid)",
        "china_order_id": "MOQ1-WZ-44109",
        "tracking": "SKN-PK-5519204",
        "status": "Shipped from China",
    },
    {
        "order_no": "PF-2026-2003",
        "date": "2026-12-11",
        "customer": "Ahsan Dawood",
        "phone": "+92 300 2198840",
        "address": "House 11, Street 8, Sector F-6/3",
        "city": "Islamabad",
        "sku": "PF-17",
        "item": "Intrecciato Weekender (OS) + Suede Loafers (EU 42)",
        "qty": 2,
        "source_url": PRODUCTS[16]["source_url"],
        "paid_pkr": 75000,
        "cost_pkr": 39370,
        "payment": "Private IBFT (Prepaid)",
        "china_order_id": "MOQ1-GZ-77821",
        "tracking": "",
        "status": "Ordered in China",
    },
    {
        "order_no": "PF-2026-2004",
        "date": "2026-12-12",
        "customer": "Omar Khawaja",
        "phone": "+92 301 8223109",
        "address": "Apt 902, Emaar Coral Towers, DHA Phase 8",
        "city": "Karachi",
        "sku": "PF-15",
        "item": "Espresso Calfskin Slides (EU 43) + 18K Medallion (50 cm)",
        "qty": 2,
        "source_url": PRODUCTS[14]["source_url"],
        "paid_pkr": 37000,
        "cost_pkr": 18880,
        "payment": "White-Glove COD",
        "china_order_id": "",
        "tracking": "",
        "status": "Pending China Order",
    },
]


def build_workbook(output_dir: str):
    os.makedirs(output_dir, exist_ok=True)
    wb = openpyxl.Workbook()

    dark_fill = PatternFill("solid", fgColor="111111")
    sub_fill = PatternFill("solid", fgColor="F3F2EE")
    green_fill = PatternFill("solid", fgColor="E6F4EA")
    zebra_fill = PatternFill("solid", fgColor="FAFAF8")
    accent_fill = PatternFill("solid", fgColor="8A6B3F")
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

    # TAB 1: MOQ1_Luxury_Catalog_Margins
    ws1 = wb.active
    ws1.title = "MOQ1_Luxury_Catalog_Margins"
    ws1.views.sheetView[0].showGridLines = True

    ws1.merge_cells("A1:Q1")
    ws1["A1"] = "PARAGON FALCON MAISON — TRUE MOQ-1 ULTRA-LUXURY CHINA-TO-PAKISTAN MASTER SHEET (24 ELITE SKUS)"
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
        "100% TRUE MOQ = 1 SINGLE-PIECE PRICING (Zero Bulk 500-pc Trap!). Edit cell B2 (FX rate) or Column K (PARAGON FALCON Price PKR) to auto-recalculate ALL profits! "
        "Includes single-parcel Insured DDP Air Courier + Matte-Black Rigid Box + Pre-Dispatch QC Photo Proof."
    )
    ws1["C2"].font = muted_font
    ws1["C2"].fill = sub_fill
    ws1.row_dimensions[2].height = 24

    headers1 = [
        "SKU",
        "PARAGON FALCON Luxury Piece",
        "Maison Dept.",
        "Global Quiet-Luxury Reference",
        "MOQ-1 China Atelier & Platform",
        "Fixed MOQ-1 Single-Piece Guarantee",
        "MOQ-1 Unit Cost (USD)",
        "Unit Cost (PKR)",
        "DDP Air + Rigid Box + QC (PKR)",
        "Total 1-Pc Landed Cost (PKR)",
        "PARAGON FALCON Price (PKR)",
        "Net Profit / Order (PKR)",
        "Net Margin %",
        "Global Luxury Ref (PKR)",
        "Value Index %",
        "MOQ-1 China Atelier Link (Click)",
        "1-Click Backup MOQ-1 Link",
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
            p["luxury_ref"],
            f"{p['supplier']} [{p['platform']}]",
            p["moq_note"],
            p["china_usd"],
            f"=ROUND(G{r}*$B$2,0)",
            p["ship_pkr"],
            f"=H{r}+I{r}",
            p["sell_pkr"],
            f"=K{r}-J{r}",
            f"=IF(K{r}>0,L{r}/K{r},0)",
            p["ref_pkr"],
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
                c.value = f"Open MOQ-1 Source ({p['sku']})"
                c.font = link_font
                c.alignment = Alignment(horizontal="center", vertical="center")
            elif col_idx == 17:
                c.hyperlink = ali_url
                c.value = "1-Pc Backup Search"
                c.font = link_font
                c.alignment = Alignment(horizontal="center", vertical="center")

    end_row = start_row + len(PRODUCTS) - 1
    tot_row = end_row + 1
    ws1.row_dimensions[tot_row].height = 28

    ws1.cell(row=tot_row, column=1, value="TOTAL / AVG").font = bold_font
    ws1.cell(row=tot_row, column=2, value=f'=COUNTA(A{start_row}:A{end_row})&" Luxury MOQ-1 Pieces"').font = bold_font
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

    col_widths1 = [13, 38, 16, 36, 44, 42, 16, 16, 20, 20, 20, 20, 13, 18, 14, 24, 20]
    for i, w in enumerate(col_widths1, start=1):
        ws1.column_dimensions[get_column_letter(i)].width = w

    ws1.freeze_panes = "C5"
    ws1.auto_filter.ref = f"A4:Q{end_row}"

    # TAB 2: Private_Client_Orders_Queue
    ws2 = wb.create_sheet("Private_Client_Orders_Queue")
    ws2.merge_cells("A1:P1")
    ws2["A1"] = "PARAGON FALCON MAISON — SINGLE-PIECE (MOQ-1) CHINA FULFILLMENT QUEUE"
    ws2["A1"].fill = accent_fill
    ws2["A1"].font = title_font
    ws2["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws2.row_dimensions[1].height = 34

    headers2 = [
        "Order #",
        "Date",
        "Private Client",
        "Phone (+92)",
        "Full Pakistan Street Address",
        "City",
        "SKU",
        "Reserved Luxury Piece(s)",
        "Qty",
        "MOQ-1 Atelier Link (Click)",
        "Collected (PKR)",
        "Total MOQ-1 Cost (PKR)",
        "Net Profit (PKR)",
        "Payment Method",
        "China Agent / Order ID",
        "Insured Air Tracking & Status",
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
            o["china_order_id"] or "TO BE ALLOCATED",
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
                c.value = f"Order 1-Pc {o['sku']} ->"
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

    col_widths2 = [16, 12, 18, 17, 36, 13, 12, 42, 6, 22, 16, 18, 16, 20, 18, 30]
    for i, w in enumerate(col_widths2, start=1):
        ws2.column_dimensions[get_column_letter(i)].width = w
    ws2.freeze_panes = "C4"

    # TAB 3: Elite_Margin_Dashboard_SOP
    ws3 = wb.create_sheet("Elite_Margin_Dashboard_SOP")
    ws3.merge_cells("A1:D1")
    ws3["A1"] = "PARAGON FALCON MAISON — ULTRA-LUXURY MOQ-1 PROFIT DASHBOARD & EXECUTION SOP"
    ws3["A1"].fill = dark_fill
    ws3["A1"].font = title_font
    ws3["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws3.row_dimensions[1].height = 34

    kpis = [
        ("Total Curated MOQ-1 Luxury SKUs", f"=COUNTA(MOQ1_Luxury_Catalog_Margins!A{start_row}:A{end_row})", "0"),
        ("Average True MOQ-1 Landed Cost (PKR)", f"=AVERAGE(MOQ1_Luxury_Catalog_Margins!J{start_row}:J{end_row})", '"Rs "#,##0'),
        ("Average PARAGON FALCON Elite Price (PKR)", f"=AVERAGE(MOQ1_Luxury_Catalog_Margins!K{start_row}:K{end_row})", '"Rs "#,##0'),
        ("Average Net Profit Per Single Order (PKR)", f"=AVERAGE(MOQ1_Luxury_Catalog_Margins!L{start_row}:L{end_row})", '"Rs "#,##0'),
        ("Average Net Profit Margin (%)", f"=AVERAGE(MOQ1_Luxury_Catalog_Margins!M{start_row}:M{end_row})", "0.0%"),
        ("Highest Single-Order Net Profit (PKR)", f"=MAX(MOQ1_Luxury_Catalog_Margins!L{start_row}:L{end_row})", '"Rs "#,##0'),
        ("Projected Monthly Net Profit (30 Orders / 1/day)", f"=AVERAGE(MOQ1_Luxury_Catalog_Margins!L{start_row}:L{end_row})*30", '"Rs "#,##0'),
        ("Projected Monthly Net Profit (90 Orders / 3/day)", f"=AVERAGE(MOQ1_Luxury_Catalog_Margins!L{start_row}:L{end_row})*90", '"Rs "#,##0'),
        ("Projected Monthly Net Profit (150 Orders / 5/day)", f"=AVERAGE(MOQ1_Luxury_Catalog_Margins!L{start_row}:L{end_row})*150", '"Rs "#,##0'),
    ]

    ws3.cell(row=3, column=1, value="Key Maison Business Metric").fill = dark_fill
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
    ws3[f"A{sop_start}"] = "HYBRID MOQ-1 CHINA -> PAKISTAN ELITE LUXURY EXECUTION WORKFLOW"
    ws3[f"A{sop_start}"].fill = accent_fill
    ws3[f"A{sop_start}"].font = white_bold
    ws3.row_dimensions[sop_start].height = 26

    steps = [
        ("Step 1 — Private Client Reserves Piece on paragonfalcon.vercel.app", "Client pays via Private IBFT / JazzCash / EasyPaisa or requests White-Glove COD (20% deposit recommended on Rs 30,000+ coats & bags)."),
        ("Step 2 — Single-Unit (MOQ 1) Purchase via Private China Agent", "Send the exact SKU & size to your Guangzhou Private Luxury Sourcing Agent (or order 1-pc Ready-to-Ship on Alibaba Trade Assurance). Exact fixed 1-pc price — ZERO 500-pc bulk trap."),
        ("Step 3 — Macro QC Photo Proof & Falcon Packaging", "Agent inspects stitching, calfskin grain, suede nap, or 18K PVD finish, sends macro QC photos (which you forward to client on WhatsApp!), attaches Paragon Falcon woven tag, and seals in rigid matte-black box."),
        ("Step 4 — Priority Insured DDP Air Dispatch (6-9 Days)", "Agent dispatches via DHL / SkyNet / Aramex DDP Express Air directly to Karachi (DHA/Clifton), Lahore (DHA/Gulberg), Islamabad (F-6/F-7/E-7) & nationwide."),
        ("Step 5 — Keep Rs 6,720 to Rs 23,660 Net Profit Per Single Piece", "Example: Client pays Rs 44,500 for Slate Wool-Cashmere Overcoat -> Total 1-pc landed cost Rs 22,530 -> You keep Rs 21,970 net profit with Rs 0 inventory risk!"),
    ]
    for idx, (st, desc) in enumerate(steps):
        r = sop_start + 1 + idx
        ws3.row_dimensions[r].height = 38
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

    ws3.column_dimensions["A"].width = 48
    ws3.column_dimensions["B"].width = 24
    ws3.column_dimensions["C"].width = 36
    ws3.column_dimensions["D"].width = 36

    xlsx_path = os.path.join(output_dir, "PARAGON-FALCON-China-Dropshipping-Master-Sheet.xlsx")
    wb.save(xlsx_path)

    csv_products = os.path.join(output_dir, "1-china-products-margins.csv")
    with open(csv_products, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "SKU", "Luxury Piece", "Maison Department", "Global Luxury Reference",
            "MOQ-1 China Atelier", "Platform", "Fixed MOQ-1 Guarantee",
            "MOQ-1 Cost (USD)", "Unit Cost (PKR @280)", "DDP Air + Rigid Box + QC (PKR)",
            "Total 1-Pc Landed Cost (PKR)", "PARAGON FALCON Price (PKR)",
            "Net Profit Per Order (PKR)", "Net Margin %", "Global Luxury Ref (PKR)",
            "MOQ-1 Atelier URL", "1-Pc Backup Search URL"
        ])
        for p in PRODUCTS:
            cost_pkr = round(p["china_usd"] * FX_USD_PKR)
            landed = cost_pkr + p["ship_pkr"]
            margin = p["sell_pkr"] - landed
            margin_pct = round((margin / p["sell_pkr"]) * 100, 1)
            ali_url = f"https://www.aliexpress.com/wholesale?SearchText={quote_plus(p['dropship_query'])}"
            writer.writerow([
                p["sku"], p["name"], p["category"], p["luxury_ref"],
                p["supplier"], p["platform"], p["moq_note"],
                f"${p['china_usd']:.2f}", cost_pkr, p["ship_pkr"],
                landed, p["sell_pkr"], margin, f"{margin_pct}%",
                p["ref_pkr"], p["source_url"], ali_url
            ])

    print("Saved XLSX:", xlsx_path)
    print("Saved CSV:", csv_products)


if __name__ == "__main__":
    build_workbook(os.path.join(os.path.dirname(__file__), "..", "exports"))
