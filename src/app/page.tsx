import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Cpu,
  Instagram,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { ProductCard } from "@/components/ProductCard";
import { HomeStudentBanner } from "@/components/HomeStudentBanner";
import { BRAND, CHINA_HUBS } from "@/lib/constants";
import { getAllProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const products = getAllProducts();
  const flagshipSlugs = [
    "ivory-double-faced-wool-trench",
    "slate-double-faced-wool-overcoat",
    "sand-suede-walk-loafers",
    "espresso-calfskin-atelier-slides",
    "cognac-calfskin-resort-slides",
    "18k-gold-falcon-medallion-necklace",
    "18k-gold-herringbone-necklace",
    "espresso-intrecciato-calfskin-weekender",
    "oatmeal-cashmere-wool-atelier-cap",
    "espresso-structured-wool-blazer",
    "camel-velour-suede-harrington-bomber",
    "ecru-linen-silk-camp-shirt",
  ];
  const featured = flagshipSlugs
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const lookbookReels = [
    {
      title: "Water-Repellent Suede Walk Loafers",
      tag: "@paragonfalcon.pk · Footwear",
      image: "/images/prod-suede-loafers.jpg",
      slug: "sand-suede-walk-loafers",
      caption: "Bench-Made Suede Loafers — Rs 26,500",
    },
    {
      title: "Hand-Stitched Calfskin Slides",
      tag: "@paragonfalcon.pk · Atelier Chappal",
      image: "/images/prod-men-chappal.jpg",
      slug: "espresso-calfskin-atelier-slides",
      caption: "Full-Grain Calfskin Slides — Rs 21,500",
    },
    {
      title: "18K PVD Gold Herringbone Chain",
      tag: "@paragonfalcon.pk · Fine Jewelry",
      image: "/images/prod-women-necklace.jpg",
      slug: "18k-gold-herringbone-necklace",
      caption: "Waterproof 18K PVD Gold — Rs 14,500",
    },
    {
      title: "Intrecciato Calfskin Weekender",
      tag: "@paragonfalcon.pk · Leather Goods",
      image: "/images/prod-woven-weekender.jpg",
      slug: "espresso-intrecciato-calfskin-weekender",
      caption: "Hand-Woven Calfskin — Rs 48,500",
    },
  ];

  return (
    <StoreShell>
      {/* Editorial Campaign Hero — Full Retina 16:9 */}
      <section className="relative overflow-hidden border-b border-[#E5E2DA] bg-[#161513]">
        <div className="relative mx-auto max-w-[1680px]">
          <div className="relative min-h-[78vh] w-full lg:min-h-[85vh]">
            <img
              src="/images/hero-campaign.jpg"
              alt="Paragon Falcon Atelier Collection 01 Luxury Campaign"
              className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0C]/82 via-[#0D0D0C]/40 to-transparent" />

            <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:min-h-[85vh] lg:justify-center lg:pb-0 lg:px-8">
              <div className="max-w-xl text-white">
                <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#D7C098]">
                  Pakistan&apos;s First AI-Regulated Luxury Maison · Collection 01
                </p>
                <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                  Quiet Luxury.
                  <br />
                  Regulated by AI.
                </h1>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-[#E4E1D8]">
                  Double-faced wool-cashmere tailoring, bench-made suede loafers, hand-stitched full-grain calfskin slides, brushed cashmere caps, and 18K PVD architectural jewelry — curated for Pakistan&apos;s most discerning wardrobes.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2.5 bg-[#F5F3EE] px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111111] transition-opacity hover:opacity-90"
                  >
                    Explore All 24 Pieces
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 border border-white/55 bg-black/25 px-6 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    The AI Maison
                  </Link>
                </div>

                <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/20 pt-5 text-[10px] uppercase tracking-[0.18em] text-[#DFDCD4]">
                  <span>Cashmere-Wool Tailoring</span>
                  <span>Suede Loafers &amp; Calfskin Slides</span>
                  <span>18K PVD Jewelry</span>
                  <span>Woven Leather</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Maison Pillars */}
      <section className="border-b border-[#E5E2DA] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#E5E2DA] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {[
            {
              icon: Cpu,
              title: "AI-Regulated Quality",
              desc: "Every garment, shoe, and jewelry piece passes macro stitch, grain, and weight verification before dispatch.",
            },
            {
              icon: Sparkles,
              title: "Single-Piece Precision",
              desc: "Zero mass warehouse dumping — each reservation allocates your individual unit directly from the atelier.",
            },
            {
              icon: Truck,
              title: "Insured White-Glove Air",
              desc: "Complimentary priority insured air courier in rigid matte-black boxes to Karachi, Lahore & Islamabad.",
            },
            {
              icon: RefreshCw,
              title: "Private Concierge Care",
              desc: "1-on-1 WhatsApp sizing guidance, pre-dispatch QC photo proof, private IBFT / COD & 14-day exchanges.",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3.5 px-6 py-7">
              <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7B4F]" />
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B56]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Atelier Collection 01 */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-[#E5E2DA] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#9A7B4F]">
              Curated Private Client Selection · 24 Numbered Silhouettes
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
              Atelier Collection 01
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8 transition-opacity hover:opacity-70"
          >
            View All 24 Pieces
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Dedicated Editorial Category Campaigns (Unique Non-Duplicated Photography) */}
      <section className="border-t border-[#E5E2DA] bg-[#F3F2EE] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#9A7B4F]">
                Explore By Maison Department
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
                Tailored For Every Circle
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                label: "Women's Maison (8)",
                sub: "Cashmere Trench · Tailored Blazer · Calfskin Slides · 18K Jewelry",
                href: "/shop?category=women",
                image: "/images/cat-women-edit.jpg",
              },
              {
                label: "Men's Maison (8)",
                sub: "Wool Overcoat · Suede Loafers · Calfskin Chappal · 18K Medallion",
                href: "/shop?category=men",
                image: "/images/cat-men-edit.jpg",
              },
              {
                label: "Objects & Jewelry (8)",
                sub: "Intrecciato Weekender · Cashmere Cap · Onyx Sterling · Penny Loafers",
                href: "/shop?category=unisex",
                image: "/images/cat-unisex-edit.jpg",
              },
            ].map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className="group relative aspect-[3/4] overflow-hidden bg-[#EAE7DF]"
              >
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#DFDCD4]">
                    {cat.sub}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <h3 className="font-serif text-3xl font-medium">{cat.label}</h3>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Craft, AI Regulation & Signature Woven Finishing */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#9A7B4F]">
              Autonomous Maison Architecture
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#111111]">
              Rare Materials. Individual Craft. Zero Compromise.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C5B56]">
              From Tongxiang cashmere-wool mills to Guangzhou full-grain leather workshops and Shenzhen 18K Vacuum PVD jewelry ateliers, our AI-regulated platform allocates every piece individually, runs macro quality authentication, and dispatches insured white-glove air parcels direct to Pakistan.
            </p>

            <div className="mt-6 space-y-3 border-t border-[#E5E2DA] pt-6">
              {CHINA_HUBS.map((hub) => (
                <div key={hub.city} className="flex items-baseline justify-between gap-4 text-xs">
                  <div>
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#111111]">
                      {hub.city}
                    </span>
                    <span className="ml-2 text-[#5C5B56]">{hub.specialty}</span>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 border border-[#111111] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              Discover The AI Maison
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="relative overflow-hidden border border-[#E5E2DA] bg-[#F3F2EE]">
              <img
                src="/images/brand-woven-label.jpg"
                alt="Paragon Falcon Matte Black Woven Collar Label Detail"
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="grid grid-cols-3 divide-x divide-[#E5E2DA] border-t border-[#E5E2DA] bg-white text-center">
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#111111]">1-of-1</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    Individual Allocation
                  </p>
                </div>
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#9A7B4F]">100% QC</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    Pre-Dispatch Photo
                  </p>
                </div>
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#111111]">6–9 Days</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    Insured Air Express
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI-Regulated Luxury Maison & Private Concierge Band */}
      <HomeStudentBanner />

      {/* Private Client Editorial Lookbook */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A7B4F]">
              <Instagram className="h-3.5 w-3.5" />
              <span>{BRAND.instagramHandle} · Private Lookbook</span>
            </div>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
              Signature Footwear, Slides &amp; Fine Jewelry
            </h2>
          </div>
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8 hover:opacity-70"
          >
            Follow {BRAND.instagramHandle} →
          </a>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {lookbookReels.map((reel) => (
            <Link
              key={reel.slug}
              href={`/product/${reel.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-[#ECEAE4]"
            >
              <img
                src={reel.image}
                alt={reel.title}
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 bg-black/60 px-2.5 py-1 text-[10px] font-medium tracking-[0.1em] text-white backdrop-blur-sm">
                <Clock className="h-3 w-3 text-[#C5A879]" />
                {reel.tag}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="text-xs font-medium">{reel.title}</p>
                <p className="mt-0.5 text-[11px] text-[#DFDCD4]">{reel.caption}</p>
                <span className="mt-2 inline-block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E8D5B3] underline underline-offset-4">
                  Reserve This Piece
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
