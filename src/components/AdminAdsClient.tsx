"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Film, Megaphone, Target } from "lucide-react";

const AD_CREATIVES = [
  {
    id: "shacket",
    product: "Espresso Wide-Wale Corduroy Shacket",
    price: "Rs 5,950",
    lamaPrice: "Rs 9,450",
    profit: "+Rs 3,146 / order (52.9% margin)",
    image: "/images/ad-corduroy-shacket.jpg",
    slug: "/product/espresso-corduroy-shacket",
    headline: "Why Pay Rs 9,450 at the Mall? Heavy Corduroy Shacket — Rs 5,950",
    cta: "Shop Now",
    primaryText: `Same heavy wide-wale corduroy silhouette you see in Dolmen & Packages Mall for Rs 9,450+ — direct from source for Rs 5,950.

✓ Heavy structured cotton corduroy (twin chest utility pockets)
✓ Espresso Brown & Warm Khaki — S to XL
✓ JazzCash / EasyPaisa / Bank Transfer (use PREPAID200 for Rs 200 off) & COD across Pakistan
✓ 15% University Student Pass (LUMS, IBA, NUST, FAST, GIKI)

Tap Shop Now before Batch 01 fills up.`,
  },
  {
    id: "loafers",
    product: "Monolith Chunky Leather Penny Loafers",
    price: "Rs 6,450",
    lamaPrice: "Rs 11,950",
    profit: "+Rs 3,300 / order (51.2% margin)",
    image: "/images/ad-penny-loafers.jpg",
    slug: "/product/monolith-chunky-penny-loafers",
    headline: "Chunky Leather Penny Loafers — Rs 6,450 (46% Below High-Street)",
    cta: "Shop Now",
    primaryText: `The exact chunky lug-sole penny loafer silhouette selling for Rs 11,950+ across Pakistani high-street malls — now Rs 6,450 direct from Paragon Falcon.

✓ Lightweight matte-black lug sole with cushioned insole
✓ EU 40 to EU 44 (true to size)
✓ Pairs cleanly with wide-leg trousers & straight denim
✓ Free nationwide delivery + Rs 200 off prepaid (Code: PREPAID200)

Save Rs 5,500 on your winter rotation. Order now.`,
  },
  {
    id: "tote",
    product: "Obsidian Pebbled Commuter Tote Bag",
    price: "Rs 6,250",
    lamaPrice: "Rs 11,950",
    profit: "+Rs 3,250 / order (52.0% margin)",
    image: "/images/ad-commuter-tote.jpg",
    slug: "/product/obsidian-commuter-tote-bag",
    headline: "Structured Pebbled Commuter Tote — Rs 6,250 (Save Rs 5,700)",
    cta: "Shop Now",
    primaryText: `Minimalist architectural tote built for university, studio, and office runs — zero loud logos, 48% below mall retail.

✓ Structured matte pebbled grain finish + detachable crossbody strap
✓ Fits 13" sleeve / iPad, notebook & daily essentials cleanly
✓ Free delivery across Karachi, Lahore, Islamabad & nationwide
✓ Use STUDENT15 for 15% off with campus pass

Shop Drop 01 today.`,
  },
  {
    id: "trousers",
    product: "Taupe Double-Pleated Wide Trousers",
    price: "Rs 6,450",
    lamaPrice: "Rs 10,950",
    profit: "+Rs 2,354 / order (36.5% margin)",
    image: "/images/ad-pleated-trousers.jpg",
    slug: "/product/taupe-pleated-wide-trousers",
    headline: "Tailored Double-Pleated Wide Trousers — Rs 6,450 (41% Less)",
    cta: "Shop Now",
    primaryText: `Fluid tailored wide-leg drape that usually costs Rs 10,950 at mall high-street stores — direct from source at Rs 6,450.

✓ High-waist double front pleats in Stone Taupe & Obsidian Black
✓ Full architectural break over chunky loafers or white sneakers
✓ 14-day hassle-free WhatsApp size exchange across Pakistan

Tap Shop Now to lock your size.`,
  },
];

const REELS_SCRIPTS = [
  {
    title: "Reel #1 — The Rs 9,450 Mall Tag Hook (Highest Converting)",
    duration: "18 seconds",
    hook: "Show price tag / mall interior text: 'Mall brands charge Rs 9,450 for this corduroy shacket.'",
    body: "Cut directly to you putting on the Paragon Falcon Espresso Corduroy Shacket over a white tee in warm daylight. Show close-up corduroy rib texture, buttons, pocket stitching. Overlay text: 'Same Guangdong mill. Zero mall rent. Rs 5,950.'",
    cta: "Overlay: 'Free delivery + Rs 200 off JazzCash/EasyPaisa (Code: PREPAID200) — Link in bio.'",
  },
  {
    title: "Reel #2 — Chunky Penny Loafers Unboxing & Fit Check",
    duration: "22 seconds",
    hook: "Close-up of chunky matte black penny loafers stepping onto concrete stairs. Text: 'Rs 11,950 at the mall vs Rs 6,450 direct.'",
    body: "Quick 3-outfit transition (Wide Pleated Trousers → Matte Black Cargos → Relaxed Denim). Emphasize how light the lug sole feels.",
    cta: "Text: 'EU 40–44 live now on Paragon Falcon. Link in bio.'",
  },
  {
    title: "Reel #3 — What Fits Inside Our Rs 6,250 Commuter Tote (Campus Edit)",
    duration: "25 seconds",
    hook: "'LUMS / IBA / NUST students — stop spending Rs 12,000 on a daily uni bag.'",
    body: "Pack iPad, charger, perfume, sunglasses, notebook, water bottle smoothly inside the Obsidian Pebbled Commuter Tote. Clip on the detachable crossbody strap.",
    cta: "'Claim your instant 15% Student Pass on our site!'",
  },
  {
    title: "Reel #4 — Full Lama-Style Winter Outfit Under Rs 13,000",
    duration: "20 seconds",
    hook: "'Building a Rs 25,000 high-street winter fit for half the price in Pakistan.'",
    body: "Layer Arch 240gsm Tee (Rs 2,950) + Espresso Corduroy Shacket (Rs 5,950) + Matte Wide Cargos (Rs 6,450). Show side-by-side total comparison saving Rs 8,000+.",
    cta: "'Shop Drop 01 — All Pakistan delivery.'",
  },
  {
    title: "Reel #5 — Radical Transparency: How China→Pakistan Direct Saves You 35%",
    duration: "28 seconds",
    hook: "'Where does your Rs 10,000 mall jacket money actually go?'",
    body: "Show simple graphic breakdown: Mall rent (25%), middlemen (20%), vs Paragon Falcon direct factory sourcing from Foshan, Guangzhou & Quanzhou.",
    cta: "'Honest PKR pricing. Link in bio.'",
  },
];

export function AdminAdsClient() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-10">
      {/* Meta Ads Manager Rs 1,500/Day Blueprint */}
      <section className="border border-[#111111] bg-[#111111] p-6 text-white">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6EE7B7]">
          <Target className="h-4 w-4" />
          <span>Pakistan Launch Campaign Blueprint · Meta Ads Manager</span>
        </div>
        <h2 className="mt-2 font-serif text-3xl font-medium">
          Exact Rs 1,500 / Day Launch Structure (Karachi · Lahore · Islamabad)
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 text-xs md:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[#2D2D29] bg-[#191917] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A3A19A]">
              1. Objective &amp; Budget
            </p>
            <p className="mt-1.5 font-semibold text-white">Sales → Website Purchases</p>
            <p className="mt-1 text-[#C9C6BE]">
              Start with ABO: 3 Ad Sets × Rs 500/day = <strong>Rs 1,500/day</strong> (Rs 45k/mo). Test Shacket, Loafers, and Tote first (all 50%+ margin!).
            </p>
          </div>

          <div className="border border-[#2D2D29] bg-[#191917] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A3A19A]">
              2. Top-City Geo Targeting
            </p>
            <p className="mt-1.5 font-semibold text-white">Tier-1 High-AOV Pins</p>
            <p className="mt-1 text-[#C9C6BE]">
              Karachi (DHA, Clifton, PECHS, Bahadurabad), Lahore (DHA, Gulberg, Model Town, Johar Town), Islamabad (F/E/G Sectors, Bahria, DHA). Ages <strong>18–32</strong>.
            </p>
          </div>

          <div className="border border-[#2D2D29] bg-[#191917] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A3A19A]">
              3. Placements &amp; Pixel
            </p>
            <p className="mt-1.5 font-semibold text-white">IG Reels + IG Feed + FB Feed</p>
            <p className="mt-1 text-[#C9C6BE]">
              Add <code className="font-mono text-[#6EE7B7]">NEXT_PUBLIC_META_PIXEL_ID</code> in Vercel env vars — our app automatically fires PageView, AddToCart &amp; Purchase!
            </p>
          </div>

          <div className="border border-[#2D2D29] bg-[#191917] p-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A3A19A]">
              4. Kill / Scale Rules
            </p>
            <p className="mt-1.5 font-semibold text-white">Break-Even CPA ≈ Rs 2,000</p>
            <p className="mt-1 text-[#C9C6BE]">
              On 52% margin items (Rs 3,150+ profit), target Cost Per Purchase under <strong>Rs 1,100</strong>. Kill ads with 0 checkouts after Rs 1,500 spend; scale winners +30% every 48 hrs.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Ready-to-Run 4:5 Ad Creatives + Copy */}
      <section>
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F5132]">
          <Megaphone className="h-4 w-4" />
          <span>4 High-Margin Ad Creatives (4:5 Instagram &amp; Facebook Feed Ready)</span>
        </div>
        <h2 className="mt-1 font-serif text-3xl font-medium text-[#111111]">
          Download HD Visuals &amp; Copy-Paste Ad Text
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {AD_CREATIVES.map((ad) => (
            <div key={ad.id} className="border border-[#E5E2DA] bg-white">
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="relative aspect-[4/5] bg-[#F3F2EE] sm:col-span-5 sm:aspect-auto">
                  <img
                    src={ad.image}
                    alt={ad.product}
                    className="h-full w-full object-cover object-top"
                  />
                  <a
                    href={ad.image}
                    download={`alqasmi-ad-${ad.id}.jpg`}
                    className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-[#111111]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#111111]"
                  >
                    <Download className="h-3 w-3" />
                    Download 4:5 JPG
                  </a>
                </div>

                <div className="flex flex-col justify-between p-5 sm:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="bg-[#0F5132]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0F5132]">
                        {ad.profit}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#111111]">
                        {ad.price}{" "}
                        <span className="font-normal text-[#8E8C84] line-through">
                          {ad.lamaPrice}
                        </span>
                      </span>
                    </div>

                    <h3 className="mt-2 font-serif text-xl font-medium text-[#111111]">
                      {ad.product}
                    </h3>

                    <div className="mt-3 border border-[#E5E2DA] bg-[#FAFAF8] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5B56]">
                        Ad Headline
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[#111111]">{ad.headline}</p>
                    </div>

                    <pre className="mt-3 whitespace-pre-wrap border border-[#E5E2DA] bg-[#FAFAF8] p-3 font-sans text-[11px] leading-relaxed text-[#3E3D39]">
                      {ad.primaryText}
                    </pre>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DA] pt-3">
                    <span className="font-mono text-[10px] text-[#5C5B56]">
                      URL: {ad.slug}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          ad.id,
                          `HEADLINE: ${ad.headline}\n\nPRIMARY TEXT:\n${ad.primaryText}\n\nCTA: ${ad.cta}\nLANDING PAGE: ${ad.slug}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 bg-[#111111] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white"
                    >
                      {copiedId === ad.id ? (
                        <>
                          <Check className="h-3 w-3" />
                          Copied Copy
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy Ad Text
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Ready-to-Film Viral Reels / TikTok Scripts */}
      <section className="border border-[#E5E2DA] bg-white p-6">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F5132]">
          <Film className="h-4 w-4" />
          <span>Organic + Paid Short-Form Video Playbook</span>
        </div>
        <h2 className="mt-1 font-serif text-3xl font-medium text-[#111111]">
          5 Ready-to-Film Instagram Reels &amp; TikTok Scripts
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {REELS_SCRIPTS.map((script, idx) => (
            <div key={idx} className="border border-[#E5E2DA] bg-[#FAFAF8] p-5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-[#111111]">{script.title}</h3>
                <span className="shrink-0 bg-[#111111] px-2 py-0.5 font-mono text-[10px] text-white">
                  {script.duration}
                </span>
              </div>
              <p className="mt-3">
                <strong className="uppercase tracking-[0.1em] text-[#0F5132]">0–3s Hook:</strong>{" "}
                {script.hook}
              </p>
              <p className="mt-2 text-[#3E3D39]">
                <strong className="uppercase tracking-[0.1em] text-[#111111]">Visual Body:</strong>{" "}
                {script.body}
              </p>
              <p className="mt-2 text-[#5C5B56]">
                <strong className="uppercase tracking-[0.1em] text-[#111111]">Closing CTA:</strong>{" "}
                {script.cta}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
