"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Cpu, MessageCircle, ShieldCheck } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/constants";

export function HomeStudentBanner() {
  return (
    <section className="border-y border-[#232220] bg-[#111111] text-[#F5F3EE]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.26em] text-[#C5A879]">
            <Cpu className="h-3.5 w-3.5" />
            <span>Pakistan&apos;s First AI-Regulated Luxury Maison</span>
          </div>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Every Single Piece Verified by AI. Delivered by Private Concierge.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#B9B6AE]">
            No mass factory overproduction. When you reserve a piece, our autonomous AI atelier system locks your exact unit with our specialist mill, runs macro stitching &amp; leather-grain QC inspection before dispatch, and routes insured air delivery straight to Karachi, Lahore, Islamabad &amp; nationwide.
          </p>
          <div className="mt-6 flex flex-wrap gap-6 text-[11px] uppercase tracking-[0.16em] text-[#D8D4CA]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A879]" />
              Pre-Dispatch QC Photo Proof
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A879]" />
              Rigid Magnetic Presentation Box
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsAppUrl(
              "Salam Paragon Falcon Private Concierge — I would like private sizing and styling assistance for Atelier Collection 01."
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2.5 bg-[#F5F3EE] px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#111111] transition-opacity hover:opacity-90"
          >
            <MessageCircle className="h-4 w-4" />
            Private Concierge
          </a>
          <Link
            href="/about"
            className="inline-flex shrink-0 items-center gap-2 border border-white/25 px-6 py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111]"
          >
            How AI Maison Works
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
