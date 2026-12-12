import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Factory, ShieldCheck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { CHINA_HUBS, formatPKR } from "@/lib/constants";

export default function AboutPage() {
  return (
    <StoreShell>
      {/* Editorial Intro */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#0F5132]">
            Brand Manifesto · Sourcing Transparency
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium leading-tight tracking-tight text-[#111111]">
            Built In Pakistan. Milled Directly At Source.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#5C5B56]">
            ALQASMI started with a straightforward observation of Pakistan&apos;s high-street fashion scene: Gen-Z shoppers were paying Rs 3,800 to Rs 4,900 at mall storefronts for hoodies and denim imported from the exact same Guangdong factories — with half the tag price paying for flagship mall rent and slow retail layers.
          </p>
        </div>

        <div className="mt-10 overflow-hidden border border-[#E5E2DA]">
          <img
            src="/images/about-atelier.jpg"
            alt="ALQASMI Sourcing Atelier"
            className="aspect-[16/8] w-full object-cover"
          />
        </div>
      </section>

      {/* Radical Price Anatomy Comparison */}
      <section className="border-y border-[#E5E2DA] bg-[#F3F2EE] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
              Open-Book Economics · 420gsm Boxy Hoodie Example
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#111111]">
              Why ALQASMI Costs 24% Less
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* ALQASMI Card */}
            <div className="border border-[#111111] bg-white p-8">
              <div className="flex items-center justify-between">
                <span className="font-serif text-2xl font-semibold tracking-[0.18em]">ALQASMI</span>
                <span className="bg-[#0F5132] px-3 py-1 font-mono text-xs font-semibold text-white">
                  {formatPKR(2950)}
                </span>
              </div>
              <div className="mt-6 space-y-3 text-xs">
                {[
                  ["Foshan 420gsm Combed Fleece Mill (¥41)", "Rs 1,620", 55],
                  ["Consolidated Air/Sea Freight + Customs Clearing", "Rs 490", 17],
                  ["Woven Labels, Hangtags & Frosted Mailer", "Rs 75", 3],
                  ["Karachi Direct Hub, QC & Express Margin", "Rs 765", 25],
                ].map(([label, val, pct]) => (
                  <div key={String(label)}>
                    <div className="flex justify-between">
                      <span className="text-[#3E3D39]">{label}</span>
                      <span className="font-mono font-semibold text-[#111111]">{val}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-[#F3F2EE]">
                      <div className="h-full bg-[#0F5132]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 flex items-center gap-2 text-xs font-medium text-[#0F5132]">
                <CheckCircle2 className="h-4 w-4" />
                Zero flagship mall rent. Direct to doorstep in 24–48 hours.
              </p>
            </div>

            {/* Traditional Mall Retail Card */}
            <div className="border border-[#E5E2DA] bg-[#FAFAF8] p-8">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C5B56]">
                  Typical Mall High-Street Brand
                </span>
                <span className="border border-[#D8D4CA] px-3 py-1 font-mono text-xs text-[#5C5B56] line-through">
                  {formatPKR(3890)}
                </span>
              </div>
              <div className="mt-6 space-y-3 text-xs">
                {[
                  ["Similar Imported Mill Fabric & Cut", "Rs 1,550", 40],
                  ["Import Freight & Clearing", "Rs 490", 13],
                  ["Flagship Mall Rent (Dolmen / Packages / Centaurus)", "Rs 980", 25],
                  ["Retail Markup & Slow Seasonal Markdown Buffer", "Rs 870", 22],
                ].map(([label, val, pct]) => (
                  <div key={String(label)}>
                    <div className="flex justify-between">
                      <span className="text-[#5C5B56]">{label}</span>
                      <span className="font-mono text-[#5C5B56]">{val}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-[#EAE7DF]">
                      <div className="h-full bg-[#9A9890]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-xs text-[#5C5B56]">
                You pay nearly Rs 1,000 extra per garment simply to subsidize mall lighting and marble floors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Five China Partner Hubs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
              Supply Chain Map
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#111111]">
              Five Specialist Partner Hubs
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8"
          >
            Explore Drop 01
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CHINA_HUBS.map((hub) => (
            <div key={hub.city} className="border border-[#E5E2DA] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-serif text-2xl font-medium text-[#111111]">
                  <Factory className="h-4 w-4 text-[#0F5132]" />
                  {hub.city}
                </span>
                <span className="font-mono text-[11px] text-[#5C5B56]">{hub.avgLeadDays}</span>
              </div>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#8E8C84]">
                {hub.region}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#111111]">{hub.specialty}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B56]">{hub.hubRole}</p>
            </div>
          ))}

          <div className="flex flex-col justify-between border border-[#111111] bg-[#111111] p-6 text-white">
            <div>
              <ShieldCheck className="h-5 w-5 text-[#6EE7B7]" />
              <h3 className="mt-3 font-serif text-2xl font-medium">Karachi Quality Check Hub</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#C9C6BE]">
                Every carton arriving from China is individually inspected, steam-finished, packed in ALQASMI frosted zip bags, and dispatched within hours across Pakistan.
              </p>
            </div>
            <Link
              href="/admin"
              className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6EE7B7] hover:underline"
            >
              Inspect Live Sourcing Ops →
            </Link>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
