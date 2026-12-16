import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, Ruler, ShieldCheck, Truck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";

const GARMENT_STANDARDS = [
  {
    title: "280 GSM Heavy Cotton Tees",
    tag: "Tees & Tops",
    spec: "100% combed ring-spun cotton jersey, pre-shrunk enzyme wash, 2.8cm ribbed collar.",
    note: "Built so the neckline stays flat and the fabric does not cling or turn sheer in Pakistani summers.",
  },
  {
    title: "310-320 GSM Structured Twill",
    tag: "Pleated Trousers & Cargos",
    spec: "High-twist cotton twill and comfort-stretch chinos with clean front pleats or flat cargo pockets.",
    note: "Cut to fall straight over sneakers or loafers without dragging or losing crease shape.",
  },
  {
    title: "440 GSM Loopback & 12G Knits",
    tag: "Hoodies, Polos & Cardigans",
    spec: "Heavyweight French terry hoodies (self-standing double hood) and breathable cotton-blend knits.",
    note: "Tailored for Karachi, Lahore, and Islamabad evenings without feeling heavy or synthetic.",
  },
  {
    title: "Karachi Inspection & Dispatch",
    tag: "Local Fulfillment",
    spec: "Every piece is checked for sizing accuracy, stitching, and clean finishing before packing.",
    note: "Dispatched Monday-Saturday (4 PM cut-off) via PostEx, Trax, and TCS with 14-day exchanges.",
  },
];

export default function AboutPage() {
  return (
    <StoreShell>
      {/* Founder Story & Brand Manifesto */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A7B4F]">
            About Paragon Falcon
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium leading-[1.06] tracking-tight text-[#111111] sm:text-6xl">
            Better Everyday Basics for Pakistan.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[#5C5B56]">
            PARAGON FALCON started with a simple frustration every shopper in Pakistan knows well: either you pay Rs 5,000 to Rs 9,000 at mall stores for a good boxy tee or pleated trouser, or you order online and get thin 160 GSM cotton that loses its shape after two washes.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#5C5B56]">
            We cut out mall rent and middlemen to focus strictly on fabric weight, honest measurements, and fast local shipping. Every Drop 01 piece uses verified 260-440 GSM fabrics, custom matte-black woven Paragon Falcon tags, and clear inch/cm size charts backed by 14-day size exchanges across Pakistan.
          </p>
        </div>

        {/* Brand Label & Packaging Proof */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="overflow-hidden border border-[#E5E2DA] lg:col-span-7">
            <img
              src="/images/brand-woven-label.jpg"
              alt="Paragon Falcon Matte Black Woven Collar Label"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="overflow-hidden border border-[#E5E2DA] lg:col-span-5">
            <img
              src="/images/brand-packaging.jpg"
              alt="Paragon Falcon Hangtag, Frosted Packaging and Falcon Embroidery"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Founder Note */}
        <div className="mt-12 border border-[#E5E2DA] bg-white p-8 sm:p-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A7B4F]">
            Founder&apos;s Note
          </p>
          <blockquote className="mt-3 font-serif text-2xl font-medium leading-snug text-[#111111] sm:text-3xl">
            &ldquo;Good clothes should not require mall markups or waiting three weeks for overseas shipping. Our goal with Paragon Falcon is simple: heavy fabrics, clean fits that match our size chart, and reliable 2-4 day delivery anywhere in Pakistan.&rdquo;
          </blockquote>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2DA] pt-4 text-xs text-[#5C5B56]">
            <div>
              <span className="font-semibold text-[#111111]">Awais Soomro</span> · Founder, Paragon Falcon Pakistan
            </div>
            <div>
              Support Hours: Mon-Sat, 10:00 AM - 8:00 PM PKT · {BRAND.whatsappDisplay}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Quality Pillars */}
      <section className="border-y border-[#E5E2DA] bg-[#111111] py-20 text-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A879]">
              How We Work
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-white">
              Four Rules Behind Every Drop
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                icon: Layers,
                title: "Exact Fabric GSM",
                desc: "Every product lists its real fabric density (260-280 GSM tees, 310 GSM twill bottoms, 440 GSM hoodies) so you know what you are paying for.",
              },
              {
                step: "02",
                icon: Ruler,
                title: "Honest Size Charts",
                desc: "Every product page includes full chest, length, shoulder, and waist specs in both inches and centimeters alongside model height.",
              },
              {
                step: "03",
                icon: CheckCircle2,
                title: "Pre-Dispatch Check",
                desc: "Orders are checked for size accuracy, collar finish, and loose threads before being sealed in frosted Paragon Falcon zip bags.",
              },
              {
                step: "04",
                icon: Truck,
                title: "Fast COD & Easy Swap",
                desc: "2-4 day tracked PostEx and TCS delivery across Pakistan, Cash on Delivery or online payment, and 14-day WhatsApp size swaps.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="border border-white/10 bg-[#171715] p-7"
              >
                <div className="flex items-center justify-between">
                  <item.icon className="h-5 w-5 text-[#C5A879]" />
                  <span className="font-mono text-xs text-[#7D7B74]">{item.step}</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-medium text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#A8A59D]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Material & Construction Specifications */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5B56]">
              Materials &amp; Construction
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#111111]">
              What Goes Into Drop 01
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8"
          >
            Browse Drop 01
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {GARMENT_STANDARDS.map((item) => (
            <div key={item.title} className="border border-[#E5E2DA] bg-white p-6">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {item.tag}
              </div>
              <h3 className="mt-3 font-serif text-2xl font-medium text-[#111111]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-xs font-medium text-[#111111]">{item.spec}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5B56]">{item.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 border border-[#111111] bg-[#111111] p-8 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A879]">
              Direct Contact
            </p>
            <h3 className="mt-2 font-serif text-3xl font-medium">
              Questions About Sizing, Orders, or Partnerships?
            </h3>
            <p className="mt-2 text-xs text-[#C9C6BE]">
              Message us on WhatsApp at {BRAND.whatsappDisplay} (Mon-Sat, 10 AM - 8 PM PKT) or email {BRAND.email}.
            </p>
          </div>
          <a
            href={buildWhatsAppUrl("Salam Paragon Falcon! I have a question about Drop 01.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 bg-[#F5F3EE] px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111111]"
          >
            WhatsApp {BRAND.whatsappDisplay}
          </a>
        </div>
      </section>
    </StoreShell>
  );
}
