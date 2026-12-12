import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Factory, ShieldCheck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { CHINA_HUBS, formatPKR } from "@/lib/constants";

export default function AboutPage() {
  return (
    <StoreShell>
      {/* Editorial Brand Story */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#0F5132]">
            Our Craft · Direct-To-Consumer
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium leading-tight tracking-tight text-[#111111]">
            Heavyweight Form. Honest Price.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#5C5B56]">
            PARAGON FALCON was founded in Pakistan with a single obsession: building architectural, heavyweight high-street essentials without the inflated mall markup. By working directly with audited textile, knitwear, and footwear specialists and shipping straight to your doorstep, we deliver luxury tailoring up to 40% below traditional mall retail.
          </p>
        </div>

        {/* Real Paragon Falcon Woven Label & Packaging Craft Gallery */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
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
              alt="Paragon Falcon Rigid Hangtag, Packaging & Embroidery Craft"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Radical Price Anatomy Comparison */}
      <section className="border-y border-[#E5E2DA] bg-[#F3F2EE] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
              Open-Book Pricing · Heavy Corduroy Shacket Example
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#111111]">
              Luxury Quality, Direct-To-Consumer Price
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="border border-[#111111] bg-white p-8">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#111111]">
                  PARAGON FALCON
                </span>
                <span className="bg-[#0F5132] px-3 py-1 font-mono text-xs font-semibold text-white">
                  {formatPKR(5950)}
                </span>
              </div>
              <div className="mt-6 space-y-3 text-xs">
                {[
                  ["Heavy Wide-Wale Cotton Corduroy Mill & Craft", "Rs 1,954", 33],
                  ["Tracked Direct Air Freight & Customs Clearance", "Rs 850", 14],
                  ["Woven Labels, Rigid Hangtags & Protective Wrap", "Rs 146", 3],
                  ["Quality Control, WhatsApp Support & Direct Margin", "Rs 3,000", 50],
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
                Up to 40% below mall retail. Zero middlemen.
              </p>
            </div>

            <div className="border border-[#E5E2DA] bg-[#FAFAF8] p-8">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C5B56]">
                  Traditional Mall High-Street Retail
                </span>
                <span className="border border-[#D8D4CA] px-3 py-1 font-mono text-xs text-[#5C5B56] line-through">
                  {formatPKR(9450)}
                </span>
              </div>
              <div className="mt-6 space-y-3 text-xs">
                {[
                  ["Comparable Imported Garment & Finishing", "Rs 2,100", 22],
                  ["Freight & Wholesale Intermediaries", "Rs 1,350", 14],
                  ["Flagship Mall Rent (Karachi / Lahore / Islamabad)", "Rs 3,200", 34],
                  ["Seasonal Markdown & Retail Markup Buffer", "Rs 2,800", 30],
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
                Traditional retail forces you to pay thousands extra per garment simply to subsidize mall floorspace.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Partner Manufacturing Hubs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
              Specialist Supply Chain
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#111111]">
              Audited Partner Mills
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

          {/* Customer-Facing Craft Card (Zero Internal Admin Links) */}
          <div className="flex flex-col justify-between border border-[#111111] bg-[#111111] p-6 text-white">
            <div>
              <ShieldCheck className="h-5 w-5 text-[#6EE7B7]" />
              <h3 className="mt-3 font-serif text-2xl font-medium">Signature Falcon Finish</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#C9C6BE]">
                Every garment is verified for exact fabric GSM weight, clean seam alignment, and finished with matte black Paragon Falcon branding, backed by our 14-day hassle-free WhatsApp exchange promise.
              </p>
            </div>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6EE7B7] hover:underline"
            >
              Shop Drop 01 Collection →
            </Link>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
