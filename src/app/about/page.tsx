import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Factory, ShieldCheck, Sparkles } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { CHINA_HUBS } from "@/lib/constants";

export default function AboutPage() {
  return (
    <StoreShell>
      {/* Editorial Maison Manifesto */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A7B4F]">
            Pakistan&apos;s First AI-Regulated Luxury Maison
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium leading-[1.06] tracking-tight text-[#111111] sm:text-6xl">
            Quiet Luxury. Regulated by Intelligence.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[#5C5B56]">
            PARAGON FALCON was established to build Pakistan&apos;s premier international-grade quiet-luxury house — replacing mass factory cycles with an autonomous AI-regulated atelier architecture. Every cashmere-wool coat, hand-stitched full-grain calfskin slide, suede walk loafer, woven weekender, and 18K PVD architectural necklace is sourced one individual piece at a time directly from specialist master workshops, verified via macro AI &amp; human QC before air dispatch, and presented to private clients across Karachi, Lahore, and Islamabad.
          </p>
        </div>

        {/* Real Paragon Falcon Woven Label & Luxury Presentation Gallery */}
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
              alt="Paragon Falcon Rigid Hangtag, Packaging & Falcon Embroidery Craft"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* The 4 Pillars of Our AI-Regulated Maison */}
      <section className="border-y border-[#E5E2DA] bg-[#111111] py-20 text-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A879]">
              Autonomous Maison Architecture
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-white">
              How AI Regulates Every Paragon Falcon Piece
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                icon: Cpu,
                title: "AI Material & Trend Curation",
                desc: "Continuous material analysis selects only old-money silhouettes: double-faced wool-cashmere, water-repellent suede, full-grain calfskin, and waterproof 18K Vacuum PVD gold.",
              },
              {
                step: "02",
                icon: Sparkles,
                title: "Single-Piece Atelier Allocation",
                desc: "Zero bulk warehouse dumping. Each client reservation triggers a dedicated 1-unit allocation directly with the specialist master workshop.",
              },
              {
                step: "03",
                icon: ShieldCheck,
                title: "Macro QC & Visual Proof",
                desc: "Before sealing in our matte-black presentation box, every stitch, leather grain, sole welt, and metal clasp passes visual inspection with photographic verification.",
              },
              {
                step: "04",
                icon: CheckCircle2,
                title: "Insured White-Glove Air Courier",
                desc: "Priority DDP air logistics deliver straight to Clifton/DHA Karachi, Gulberg/DHA Lahore, F-6/E-7 Islamabad, and nationwide in 6–9 working days.",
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

      {/* Specialist Global Material Hubs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5B56]">
              Single-Piece Specialist Network
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#111111]">
              Audited Partner Ateliers
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8"
          >
            Explore Collection 01
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CHINA_HUBS.map((hub) => (
            <div key={hub.city} className="border border-[#E5E2DA] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-serif text-2xl font-medium text-[#111111]">
                  <Factory className="h-4 w-4 text-[#9A7B4F]" />
                  {hub.city}
                </span>
                <span className="font-mono text-[11px] text-[#5C5B56]">{hub.avgLeadDays}</span>
              </div>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#8E8C84]">
                {hub.region}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#111111]">{hub.specialty}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B56]">{hub.hubRole}</p>
            </div>
          ))}

          <div className="flex flex-col justify-between border border-[#111111] bg-[#111111] p-6 text-white">
            <div>
              <ShieldCheck className="h-5 w-5 text-[#C5A879]" />
              <h3 className="mt-3 font-serif text-2xl font-medium">Signature Falcon Presentation</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#C9C6BE]">
                Every piece arrives in our matte-black rigid presentation box with dustbag, signature woven Paragon Falcon collar tag, and serialized authenticity card — backed by 14-day private concierge exchanges.
              </p>
            </div>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A879] hover:underline"
            >
              Enter Atelier Collection 01 →
            </Link>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
