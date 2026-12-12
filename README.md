# ALQASMI — Minimalist Pakistani High-Street E-Commerce + Founder Operations Hub

Full-stack Next.js 15 + TypeScript + Tailwind CSS v4 + native SQLite (`node:sqlite`) e-commerce platform and China→Pakistan import-to-retail operations hub for **ALQASMI**.

## What's Inside

### Customer Storefront (`/`)
- **Minimalist High-Street Editorial Design**: Warm alabaster canvas, serif display typography, custom studio & lookbook photography, and transparent price comparisons against typical mall retail.
- **Full Filterable Catalog (`/shop`)**: Men, Women, Unisex, Garment Type, Size stock filter, live search, and sort.
- **Product Detail Pages (`/product/[slug]`)**: Interactive size chart modal, Pakistani city delivery estimator (PostEx / TCS / CallCourier), factory transparency accordions, WhatsApp instant order button, and live verified customer reviews persisted in SQLite.
- **Pakistan Checkout (`/checkout`)**: Cash on Delivery (COD), JazzCash, EasyPaisa, and Meezan Bank IBFT with Transaction ID capture, free-shipping progress meter (Rs 4,000+), promo & student discount codes (`ALQASMI10`, `STUDENT15`, `WINTER15`, `PREPAID200`, or generated `UNI15-*` student pass codes), and atomic inventory stock deduction.
- **Live Order Tracking (`/track`)**, **China Sourcing Transparency (`/about`)**, and **All-Pakistan Shipping & 14-Day Exchange Matrix (`/shipping`)**.

### Founder Operations Hub (`/admin`)
- Default local passcode: `ALQASMI2026` (override via `ALQASMI_ADMIN_PASSCODE` and `ALQASMI_SESSION_SECRET`).
- **Executive Pulse (`/admin`)**: Gross revenue, blended margin %, city-wise Pakistan demand index vs. live orders, and Lama Retail price undercut table.
- **Orders & Fulfillment Desk (`/admin/orders`)**: Status progression, courier selector, auto-generated tracking codes, printable dispatch slips, and WhatsApp customer updates.
- **Catalog & Stock Manager (`/admin/inventory`)**: Inline PKR price & per-size warehouse stock editing plus publishing new SKUs directly to the storefront.
- **China → Pakistan Landed Cost Calculator (`/admin/calculator`)**: CNY factory quotes, Air/Sea/CPEC road freight, Pakistan HS-code customs presets, break-even unit math, and saved sourcing scenarios.
- **China Suppliers CRM & RFQ Generator (`/admin/suppliers`)**: Guangzhou, Foshan, Zhuhai, Dongguan & Yiwu factory pipeline plus copy-ready Alibaba / 1688 / WeChat outreach scripts.
- **90-Day Launch Plan & Startup Budget (`/admin/launch`)**: Interactive launch checklist and Standard (200-pc ~Rs 728k) vs. Lean (100-pc ~Rs 358k) PKR capital tracker.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/admin](http://localhost:3000/admin) for the Founder Operations Hub.
