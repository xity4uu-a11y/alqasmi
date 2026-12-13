import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Factory, ShieldCheck, Truck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { BRAND, CHINA_HUBS, buildWhatsAppUrl } from "@/lib/constants";

export default function AboutPage() {
  return (
    <StoreShell>
      {/* Editorial Brand Manifesto */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A7B4F]">
            Paragon Falcon · Our Craft
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium leading-[1.06] tracking-tight text-[#111111] sm:text-6xl">
            Heavyweight Form. Everyday Precision.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[#5C5B56]">
            PARAGON FALCON was built to bring international architectural high-street essentials directly to Pakistan at fair, everyday prices. Every 280GSM combed-cotton boxy tee, double-pleated wide-leg trouser, relaxed cargo, open-knit polo, and 440GSM hoodie is cut from high-density fabrics, finished with our custom matte-black woven Paragon Falcon label, and stocked locally in our Karachi hub for fast 2–4 day Cash on Delivery across Pakistan.
          </p>
        </div>

        {/* Real Paragon Falcon Woven Label & Packaging Gallery */}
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
              alt="Paragon Falcon Hangtag, Frosted Packaging & Falcon Embroidery"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* The 4 Pillars */}
      <section className="border-y border-[#E5E2DA] bg-[#111111] py-20 text-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A879]">
              Our Quality Standard
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-white">
              How Every Paragon Falcon Drop Is Built
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                icon: Compass,
                title: "True Heavyweight Fabrics",
                desc: "No thin 160GSM tees that lose shape after two washes. Our tees start at 280GSM combed cotton, trousers use structured 310GSM twill, and hoodies run 440GSM loopback fleece.",
              },
              {
                step: "02",
                icon: ShieldCheck,
                title: "Custom Paragon Falcon Trim",
                desc: "Every garment is finished with high-density matte-black woven collar labels, tonal falcon embroidery, custom hangtags, and reusable frosted zip bags.",
              },
              {
                step: "03",
                icon: CheckCircle2,
                title: "Local Pakistan Inspection",
                desc: "Before any order leaves our Karachi pick-pack-ship hub, our team verifies exact sizing, seam stitching, and collar structure piece by piece.",
              },
              {
                step: "04",
                icon: Truck,
                title: "2–4 Day Nationwide COD",
                desc: "Same-day 4 PM dispatch via PostEx, Trax & TCS to Karachi, Lahore, Islamabad, Faisalabad, Multan & nationwide — backed by 14-day hassle-free exchanges.",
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

      {/* Mill & Fulfillment Network */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5B56]">
              Direct Production &amp; Local Pick-Pack-Ship
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#111111]">
              From Audited Mills Straight to Our Karachi Hub
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8"
          >
            Shop Drop 01
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {CHINA_HUBS.map((hub) => (
            <div key={hub.city} className="border border-[#E5E2DA] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-serif text-xl font-medium text-[#111111]">
                  <Factory className="h-4 w-4 shrink-0 text-[#9A7B4F]" />
                  {hub.city}
                </span>
              </div>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#8E8C84]">
                {hub.region}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#111111]">{hub.specialty}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B56]">{hub.hubRole}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 border border-[#111111] bg-[#111111] p-8 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A879]">
              Direct Brand Support
            </p>
            <h3 className="mt-2 font-serif text-3xl font-medium">
              Questions on Fit, Fabric, or Bulk / Retail Partnerships?
            </h3>
            <p className="mt-2 text-xs text-[#C9C6BE]">
              Reach our founder &amp; fulfillment desk directly on WhatsApp at {BRAND.whatsappDisplay} or email {BRAND.email}.
            </p>
          </div>
          <a
            href={buildWhatsAppUrl("Salam Paragon Falcon! I'd like to connect regarding your Drop 01 collection.")}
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
