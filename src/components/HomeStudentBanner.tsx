"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";

export function HomeStudentBanner() {
  return (
    <section className="border-y border-[#232220] bg-[#111111] text-[#F5F3EE]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.26em] text-[#C5A879]">
            <Truck className="h-3.5 w-3.5" />
            <span>Paragon Falcon Pakistan Fulfillment</span>
          </div>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
            In Stock Locally. Steam-Pressed &amp; Shipped in 2–4 Days.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#B9B6AE]">
            Every Drop 01 heavyweight tee, double-pleated trouser, knit polo, and hoodie is inspected, finished with our signature matte-black woven Paragon Falcon label, packed in frosted zip-lock packaging, and dispatched nationwide from our Karachi hub with Cash on Delivery and 14-day size exchanges.
          </p>
          <div className="mt-6 flex flex-wrap gap-6 text-[11px] uppercase tracking-[0.16em] text-[#D8D4CA]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A879]" />
              Free Delivery Above Rs 5,000
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A879]" />
              PostEx &amp; TCS Cash on Delivery
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A879]" />
              14-Day Easy Size Exchange
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsAppUrl("Salam Paragon Falcon! I need quick sizing or order help for Drop 01.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2.5 bg-[#F5F3EE] px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] transition-opacity hover:opacity-90"
          >
            <MessageCircle className="h-4 w-4 text-[#0F5132]" />
            WhatsApp {BRAND.whatsappDisplay}
          </a>
          <Link
            href="/shipping"
            className="inline-flex shrink-0 items-center gap-2 border border-white/25 px-6 py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111]"
          >
            Shipping &amp; COD
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
