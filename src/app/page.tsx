import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Instagram,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { ProductCard } from "@/components/ProductCard";
import { HomeStudentBanner } from "@/components/HomeStudentBanner";
import { BRAND } from "@/lib/constants";
import { getAllProducts } from "@/lib/db";
import { toPublicProduct } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const FABRIC_STANDARDS = [
  {
    spec: "280 GSM Combed Cotton",
    detail: "Used in our boxy tees. Thick 2.8cm rib collar that stays flat and does not twist after washing.",
  },
  {
    spec: "310 GSM Cotton Twill",
    detail: "Used in our pleated trousers and cargos. Breathable for Pakistani weather while holding a sharp straight leg.",
  },
  {
    spec: "440 GSM Loopback Fleece",
    detail: "Used in our winter hoodies. Double-layer self-standing hood, heavy rib cuffs, and zero cheap drawstrings.",
  },
  {
    spec: "Karachi Dispatch Hub",
    detail: "Every piece is checked for sizing and seam strength locally before shipping via PostEx and TCS.",
  },
];

export default function HomePage() {
  const products = getAllProducts();
  const flagshipSlugs = [
    "heavyweight-boxy-tee-ivory",
    "heavyweight-washed-tee-charcoal",
    "stone-pleated-wide-trousers",
    "slate-olive-twill-cargo-trousers",
    "women-heavyweight-boxy-tee-chalk",
    "women-high-waist-pleated-trousers",
    "falcon-embroidered-boxy-tee-sage",
    "midnight-relaxed-everyday-chinos",
    "open-knit-johnny-polo-black",
    "vertical-weave-linen-camp-shirt",
    "women-washed-boxy-hoodie-charcoal",
    "brushed-corduroy-utility-overshirt",
  ];
  const featured = flagshipSlugs
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map(toPublicProduct);

  const lookbookReels = [
    {
      title: "280 GSM Falcon Boxy Tee, Bone Ivory",
      tag: "@paragonfalcon.pk · Bestseller",
      image: "/images/prod-tee-ivory.jpg",
      slug: "heavyweight-boxy-tee-ivory",
      caption: "280 GSM Combed Cotton · Rs 2,950",
    },
    {
      title: "Double-Pleated Wide Trousers, Stone",
      tag: "@paragonfalcon.pk · Tailored",
      image: "/images/prod-men-pleated-trousers.jpg",
      slug: "stone-pleated-wide-trousers",
      caption: "310 GSM Cotton Twill · Rs 5,450",
    },
    {
      title: "Women's 260 GSM Cropped Boxy Tee",
      tag: "@paragonfalcon.pk · Women's",
      image: "/images/prod-women-tee-chalk.jpg",
      slug: "women-heavyweight-boxy-tee-chalk",
      caption: "Non-Sheer Heavy Cotton · Rs 2,850",
    },
    {
      title: "Relaxed Twill Cargo Trousers, Olive",
      tag: "@paragonfalcon.pk · Bottoms",
      image: "/images/prod-men-cargo-olive.jpg",
      slug: "slate-olive-twill-cargo-trousers",
      caption: "320 GSM Brushed Twill · Rs 5,850",
    },
  ];

  return (
    <StoreShell>
      {/* Campaign Hero */}
      <section className="relative overflow-hidden border-b border-[#E5E2DA] bg-[#161513]">
        <div className="relative mx-auto max-w-[1680px]">
          <div className="relative min-h-[78vh] w-full lg:min-h-[84vh]">
            <img
              src="/images/hero-highstreet.jpg"
              alt="Paragon Falcon Drop 01 Heavyweight Tees and Wide Trousers"
              className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0C]/80 via-[#0D0D0C]/35 to-transparent" />

            <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:min-h-[84vh] lg:justify-center lg:pb-0 lg:px-8">
              <div className="max-w-xl text-white">
                <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#D7C098]">
                  Drop 01 · Pakistan
                </p>
                <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
                  Heavyweight Basics.
                  <br />
                  Built for Daily Wear.
                </h1>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-[#E4E1D8]">
                  280 GSM combed cotton boxy tees, pleated wide trousers, relaxed twill cargos, and 440 GSM hoodies. Cut properly, tagged with our woven Paragon Falcon label, and shipped across Pakistan in 2-4 days.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2.5 bg-[#F5F3EE] px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111111] transition-opacity hover:opacity-90"
                  >
                    Shop All 18 Items
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/shop?category=men"
                    className="inline-flex items-center gap-2 border border-white/55 bg-black/25 px-6 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#111111]"
                  >
                    Tees &amp; Trousers
                  </Link>
                </div>

                <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/20 pt-5 text-[10px] uppercase tracking-[0.18em] text-[#DFDCD4]">
                  <span>Tees From Rs 2,850</span>
                  <span>Trousers From Rs 4,950</span>
                  <span>Free Delivery Rs 5,000+</span>
                  <span>2-4 Day COD</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Store Guarantees */}
      <section className="border-b border-[#E5E2DA] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#E5E2DA] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {[
            {
              icon: ShieldCheck,
              title: "Verified 280-440 GSM",
              desc: "Heavy combed cotton tees, 310 GSM twill trousers, and 440 GSM fleece hoodies that hold their collar and shape.",
            },
            {
              icon: Scissors,
              title: "Custom Woven Finishing",
              desc: "Finished with matte-black Paragon Falcon woven neck labels, tonal chest embroidery, and reusable frosted bags.",
            },
            {
              icon: Truck,
              title: "2-4 Day Pakistan COD",
              desc: "Dispatched from Karachi via PostEx, Trax, and TCS with Cash on Delivery, JazzCash, EasyPaisa, and Bank IBFT.",
            },
            {
              icon: RefreshCw,
              title: "14-Day Size Exchange",
              desc: "Wrong fit? Message +92 321 1754734 on WhatsApp with your order number for a quick doorstep swap.",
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

      {/* Featured Drop 01 Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-[#E5E2DA] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#9A7B4F]">
              Heavyweight Tees · Wide Trousers · Everyday Layers
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
              Drop 01 Collection
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8 transition-opacity hover:opacity-70"
          >
            View All 18 Items
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Department Cards */}
      <section className="border-t border-[#E5E2DA] bg-[#F3F2EE] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#9A7B4F]">
                Shop By Category
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
                Everyday Wardrobe Staples
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                label: "Men (8)",
                sub: "280 GSM Tees · Pleated Trousers · Cargos · Polos",
                href: "/shop?category=men",
                image: "/images/cat-men-edit.jpg",
              },
              {
                label: "Women (6)",
                sub: "Boxy Tees · Wide Trousers · Hoodies · Ribbed Knits",
                href: "/shop?category=women",
                image: "/images/cat-women-edit.jpg",
              },
              {
                label: "Essentials (4)",
                sub: "Falcon Tees · 440 GSM Hoodies · Quarter-Zips · Caps",
                href: "/shop?category=unisex",
                image: "/images/prod-knit-sweater.jpg",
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

      {/* Fabric Weight & Construction Story */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#9A7B4F]">
              Why We Started Paragon Falcon
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#111111]">
              Proper Fabric Weights Without Mall Markups.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5C5B56]">
              Most online tees in Pakistan run thin at 160-180 GSM and lose their collar after two washes, while good boxy tees and wide-leg trousers at malls cost Rs 5,000 to Rs 9,000. We built Paragon Falcon to fix that gap directly online, with verified fabric weights, clear measurements in inches and cm, and fast local COD delivery.
            </p>

            <div className="mt-6 space-y-3 border-t border-[#E5E2DA] pt-6">
              {FABRIC_STANDARDS.map((item) => (
                <div key={item.spec} className="text-xs">
                  <span className="font-semibold uppercase tracking-[0.12em] text-[#111111]">
                    {item.spec}:
                  </span>{" "}
                  <span className="text-[#5C5B56]">{item.detail}</span>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 border border-[#111111] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              Read Our Story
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
                  <p className="font-mono text-xl font-semibold text-[#111111]">280-440</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    Verified GSM Weight
                  </p>
                </div>
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#0F5132]">2-4 Days</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    Nationwide COD
                  </p>
                </div>
                <div className="px-3 py-5">
                  <p className="font-mono text-xl font-semibold text-[#111111]">14 Days</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">
                    Easy Size Exchange
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Local Dispatch & Direct WhatsApp Band */}
      <HomeStudentBanner />

      {/* Lookbook Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#9A7B4F]">
              <Instagram className="h-3.5 w-3.5" />
              <span>{BRAND.instagramHandle} · Lookbook</span>
            </div>
            <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
              Drop 01 Tees &amp; Wide Trousers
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
                  Shop Item
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
