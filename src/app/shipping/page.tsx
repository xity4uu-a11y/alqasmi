import React from "react";
import Link from "next/link";
import { MessageCircle, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { BRAND, PAKISTAN_CITIES, buildWhatsAppUrl, formatPKR } from "@/lib/constants";

export default function ShippingPage() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#0F5132]">
          Nationwide Pakistan Logistics
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111] sm:text-5xl">
          Shipping, COD &amp; 14-Day Exchanges
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C5B56]">
          Slow 6-day mall dispatch is the #1 frustration of online fashion in Pakistan. Every ALQASMI Drop 01 piece sits ready in our Karachi fulfillment hub for immediate PostEx, TCS, and CallCourier dispatch.
        </p>

        {/* Key Policy Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="border border-[#E5E2DA] bg-white p-6">
            <Truck className="h-5 w-5 text-[#0F5132]" />
            <h2 className="mt-3 text-xs font-semibold uppercase tracking-[0.16em]">
              Free Delivery Above {formatPKR(BRAND.freeShippingThreshold)}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5C5B56]">
              Flat {formatPKR(BRAND.standardShippingPkr)} nationwide shipping below {formatPKR(BRAND.freeShippingThreshold)}. Same-day dispatch cut-off is 4:00 PM PKT Monday–Saturday.
            </p>
          </div>
          <div className="border border-[#E5E2DA] bg-white p-6">
            <RefreshCw className="h-5 w-5 text-[#0F5132]" />
            <h2 className="mt-3 text-xs font-semibold uppercase tracking-[0.16em]">
              14-Day Hassle-Free Exchange
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5C5B56]">
              Wrong size? Message us on WhatsApp with your Order Number. We schedule a doorstep rider swap in Karachi, Lahore &amp; Islamabad — no endless ticket forms.
            </p>
          </div>
          <div className="border border-[#E5E2DA] bg-white p-6">
            <ShieldCheck className="h-5 w-5 text-[#0F5132]" />
            <h2 className="mt-3 text-xs font-semibold uppercase tracking-[0.16em]">
              All Local Payments Supported
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#5C5B56]">
              Cash on Delivery (COD) nationwide, plus JazzCash, EasyPaisa, and Meezan Bank IBFT (apply <span className="font-mono text-[#111111]">PREPAID200</span> for Rs 200 off prepaid orders).
            </p>
          </div>
        </div>

        {/* City-by-City Matrix */}
        <div className="mt-12">
          <h2 className="font-serif text-3xl font-medium text-[#111111]">
            City-by-City Delivery Timelines
          </h2>
          <div className="mt-5 overflow-x-auto border border-[#E5E2DA] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E2DA] bg-[#F3F2EE]">
                  <th className="px-5 py-3.5 font-semibold uppercase tracking-[0.14em]">City</th>
                  <th className="px-5 py-3.5 font-semibold uppercase tracking-[0.14em]">Primary Courier</th>
                  <th className="px-5 py-3.5 font-semibold uppercase tracking-[0.14em]">Estimated Arrival</th>
                  <th className="px-5 py-3.5 font-semibold uppercase tracking-[0.14em]">COD Available</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]">
                {PAKISTAN_CITIES.map((city) => (
                  <tr key={city.name} className="hover:bg-[#FAFAF8]">
                    <td className="px-5 py-3.5 font-semibold text-[#111111]">{city.name}</td>
                    <td className="px-5 py-3.5 text-[#5C5B56]">{city.courier}</td>
                    <td className="px-5 py-3.5 font-mono font-medium text-[#0F5132]">
                      {city.etaDays}
                    </td>
                    <td className="px-5 py-3.5 text-[#111111]">✓ Yes (Up to Rs 25,000)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* WhatsApp CTA */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 border border-[#111111] bg-[#111111] p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-3xl font-medium">Need Instant Help With Sizing or Delivery?</h3>
            <p className="mt-1.5 text-xs text-[#C9C6BE]">
              Our Karachi fulfillment desk replies on WhatsApp within 5–10 minutes (10 AM – 11 PM PKT).
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl("Salam ALQASMI! I have a question regarding shipping or size exchange.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#111111]"
            >
              <MessageCircle className="h-4 w-4 text-[#0F5132]" />
              Chat on WhatsApp
            </a>
            <Link
              href="/track"
              className="inline-flex items-center gap-2 border border-white/40 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-white hover:bg-white/10"
            >
              Track Parcel
            </Link>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
