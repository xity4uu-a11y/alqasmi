import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Instagram,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { ProductCard } from "@/components/ProductCard";
import { HomeStudentBanner } from "@/components/HomeStudentBanner";
import { BRAND, CHINA_HUBS, formatPKR } from "@/lib/constants";
import { getAllProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const products = getAllProducts();
  const featured = products.slice(0, 12);

  const lookbookReels = [
    {
      title: "Espresso Corduroy Shacket",
      tag: "@alqasmi.pk · 37% under Lama",
      image: "/images/prod-corduroy-shacket.jpg",
      slug: "espresso-corduroy-shacket",
      caption: "Wide-Wale Corduroy Shacket — Rs 5,950",
    },
    {
      title: "Chunky Leather Penny Loafers",
      tag: "@alqasmi.pk · 46% under Lama",
      image: "/images/prod-penny-loafers.jpg",
      slug: "monolith-chunky-penny-loafers",
      caption: "Monolith Penny Loafers — Rs 6,450",
    },
    {
      title: "Obsidian Commuter Tote",
      tag: "@alqasmi.pk · 48% under Lama",
      image: "/images/prod-minimal-tote.jpg",
      slug: "obsidian-commuter-tote-bag",
      caption: "Structured Pebbled Tote — Rs 6,250",
    },
    {
      title: "Taupe Pleated Wide Trousers",
      tag: "@alqasmi.pk · 41% under Lama",
      image: "/images/prod-pleated-trousers.jpg",
      slug: "taupe-pleated-wide-trousers",
      caption: "Double-Pleated Wide Trousers — Rs 6,450",
    },
  ];

  return (
    <StoreShell>
      {/* Editorial Campaign Hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2DA] bg-[#ECEAE4]">
        <div className="relative mx-auto max-w-[1600px]">
          <div className="relative min-h-[76vh] w-full lg:min-h-[82vh]">
            <img
              src="/images/hero-campaign.jpg"
              alt="ALQASMI Drop 01 Autumn Winter Campaign"
              className="absolute inset-0 h-full w-full object-cover object-[center_15%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/75 via-[#111111]/35 to-transparent" />

            <div className="relative z-10 mx-auto flex min-h-[76vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:min-h-[82vh] lg:justify-center lg:pb-0 lg:px-8">
              <div className="max-w-xl text-white">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#E8E4DA]">
                  Drop 01 · Autumn / Winter 2026 · Pakistan
                </p>
                <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
                  Heavyweight Form.
                  <br />
                  Honest Price.
                </h1>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-[#E5E2DA]">
                  Lama-inspired contemporary high-street silhouettes sourced directly from audited Chinese mills and shipped straight to your doorstep across Pakistan — 25–48% below mall retail.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2.5 bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#111111] transition-opacity hover:opacity-90"
                  >
                    Shop All 12 Pieces
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 border border-white/60 bg-black/20 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    Direct Sourcing Story
                  </Link>
                </div>

                <div className="mt-10 flex flex-wrap gap-x-7 gap-y-2 border-t border-white/20 pt-5 text-[11px] uppercase tracking-[0.14em] text-[#DFDCD4]">
                  <span>Tees from {formatPKR(2950)}</span>
                  <span>Corduroy Shacket {formatPKR(5950)}</span>
                  <span>Penny Loafers {formatPKR(6450)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why ALQASMI Pillars — Attacking High-Street Weaknesses */}
      <section className="border-b border-[#E5E2DA] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#E5E2DA] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {[
            {
              icon: Sparkles,
              title: "15–24% Below Mall Retail",
              desc: "Zero flagship mall rent or middlemen — direct factory runs passed straight to you.",
            },
            {
              icon: Truck,
              title: "24–48 Hr Priority Dispatch",
              desc: "Same-day Karachi & overnight PostEx/TCS delivery to Lahore and Islamabad.",
            },
            {
              icon: RefreshCw,
              title: "14-Day WhatsApp Exchange",
              desc: "Instant size swaps over WhatsApp with doorstep rider pickup across major cities.",
            },
            {
              icon: ShieldCheck,
              title: "420gsm & 260gsm Verified",
              desc: "Pre-shrunk combed cotton & enzyme-washed denim tested for Pakistani weather.",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3.5 px-6 py-7">
              <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B56]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Drop 01 Collection */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-[#E5E2DA] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5B56]">
              Curated High-Street Edit · 12 Direct-Sourced Silhouettes
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
              Drop 01 Collection
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8 transition-opacity hover:opacity-70"
          >
            View Full Catalog
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Editorial Category Split (Men / Women / Unisex) */}
      <section className="border-t border-[#E5E2DA] bg-[#F3F2EE] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5B56]">
                Shop By Edit
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
                Tailored For Every Silhouette
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                label: "Men's Edit",
                sub: "Denim Jackets · Oversize Tees · Knit Polos",
                href: "/shop?category=men",
                image: "/images/prod-denim-jacket.jpg",
              },
              {
                label: "Women's Edit",
                sub: "Fisherman Knits · Unisex Boxy Fleece & Cargos",
                href: "/shop?category=women",
                image: "/images/prod-knit-sweater.jpg",
              },
              {
                label: "Unisex Heavyweights",
                sub: "420gsm Hoodies · 260gsm Graphic Tees · Wide Cargos",
                href: "/shop?category=unisex",
                image: "/images/prod-boxy-hoodie.jpg",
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#DFDCD4]">
                    {cat.sub}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <h3 className="font-serif text-3xl font-medium">{cat.label}</h3>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Radical China→Pakistan Direct Sourcing Transparency */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#0F5132]">
              Direct-From-Mill Transparency
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#111111]">
              Same Specialist Mills. Zero Mall Tax.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C5B56]">
              Most Pakistani high-street labels import from the exact same Guangdong &amp; Zhejiang apparel hubs — then add 45% in flagship mall overhead. ALQASMI operates digital-first out of our Karachi hub, publishing every mill city and fabric GSM openly.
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
                  <span className="shrink-0 font-mono text-[11px] text-[#8E8C84]">
                    {hub.avgLeadDays}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 border border-[#111111] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              See Cost Breakdown
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="relative overflow-hidden border border-[#E5E2DA] bg-[#F3F2EE]">
              <img
                src="/images/about-atelier.jpg"
                alt="ALQASMI Sourcing & Fabric Atelier"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="grid grid-cols-3 divide-x divide-[#E5E2DA] border-t border-[#E5E2DA] bg-white text-center">
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#111111]">5 Mills</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    China Specialists
                  </p>
                </div>
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#0F5132]">−22%</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    Avg. Savings vs Mall
                  </p>
                </div>
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#111111]">24–48h</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    KHI / LHE / ISB Delivery
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Student Pass Banner */}
      <HomeStudentBanner />

      {/* Instagram Reels / Lookbook Community */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
              <Instagram className="h-3.5 w-3.5" />
              <span>{BRAND.instagramHandle} · Reels &amp; Lookbook</span>
            </div>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
              Styled Across Pakistan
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
              className="group relative aspect-[3/4] overflow-hidden bg-[#F3F2EE]"
            >
              <img
                src={reel.image}
                alt={reel.title}
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
              <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 bg-black/55 px-2.5 py-1 text-[10px] font-medium tracking-[0.1em] text-white backdrop-blur-sm">
                <Clock className="h-3 w-3" />
                {reel.tag}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="text-xs font-medium">{reel.title}</p>
                <p className="mt-0.5 text-[11px] text-[#DFDCD4]">{reel.caption}</p>
                <span className="mt-2 inline-block text-[10px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">
                  Shop This Fit
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
