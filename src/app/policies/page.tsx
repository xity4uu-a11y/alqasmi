import React from "react";
import Link from "next/link";
import { RefreshCw, ShieldCheck, Truck, FileText } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";

export default function PoliciesPage() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9A7B4F]">
          Paragon Falcon Pakistan · Store Policies
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111] sm:text-5xl">
          Returns, Exchanges, Privacy &amp; Terms
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5C5B56]">
          Clear, straightforward policies for every order placed on Paragon Falcon across Pakistan. If you ever need help with an order, message us directly on WhatsApp at {BRAND.whatsappDisplay} (Mon-Sat, 10:00 AM - 8:00 PM PKT).
        </p>

        <div className="mt-10 space-y-8">
          {/* 1. Returns & 14-Day Exchanges */}
          <section id="returns" className="border border-[#E5E2DA] bg-white p-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
              <RefreshCw className="h-4 w-4 text-[#0F5132]" />
              <h2>1. 14-Day Easy Exchange &amp; Return Policy</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#3E3D39]">
              <li>
                <strong>Size Exchanges:</strong> You may request a size or item exchange within <strong>14 days</strong> of receiving your parcel. Items must be unworn, unwashed, and have the original Paragon Falcon hangtag and frosted zip bag intact.
              </li>
              <li>
                <strong>How to Request:</strong> Send your Order Number (e.g. <span className="font-mono">PF-2026-XXXX</span>) and desired size on WhatsApp at <strong>{BRAND.whatsappDisplay}</strong>. In Karachi, Lahore, and Islamabad we arrange a doorstep rider swap.
              </li>
              <li>
                <strong>Defective or Wrong Item:</strong> If you receive a damaged item or wrong size/color, Paragon Falcon covers 100% of return and replacement shipping costs, or issues a full refund via Bank IBFT / JazzCash / EasyPaisa within 3 working days of inspection.
              </li>
            </ul>
          </section>

          {/* 2. Shipping & COD */}
          <section id="shipping" className="border border-[#E5E2DA] bg-white p-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
              <Truck className="h-4 w-4 text-[#0F5132]" />
              <h2>2. Shipping &amp; Cash on Delivery (COD)</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#3E3D39]">
              <li>
                <strong>Rates:</strong> Free nationwide express delivery on orders of <strong>Rs 5,000 or more</strong>. A flat Rs 250 courier fee applies to orders below Rs 5,000.
              </li>
              <li>
                <strong>Delivery Timelines:</strong> 1-2 working days in Karachi and Hyderabad; 2-4 working days in Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Sialkot, and other cities via PostEx, Trax, and TCS.
              </li>
              <li>
                <strong>Order Verification:</strong> New Cash on Delivery orders are confirmed via a quick WhatsApp message or call before dispatch to ensure accurate delivery address and timing.
              </li>
            </ul>
          </section>

          {/* 3. Privacy Policy */}
          <section id="privacy" className="border border-[#E5E2DA] bg-white p-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
              <ShieldCheck className="h-4 w-4 text-[#0F5132]" />
              <h2>3. Privacy Policy</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#3E3D39]">
              We collect only the information needed to fulfill and deliver your order: your name, Pakistani mobile number, shipping address, and optional email address. Your details are shared strictly with our courier partners (PostEx, Trax, or TCS) to deliver your parcel and are never sold or rented to third parties. To request deletion of your contact details at any time, email <strong>{BRAND.email}</strong>.
            </p>
          </section>

          {/* 4. Terms & Garment Care */}
          <section id="terms" className="border border-[#E5E2DA] bg-white p-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
              <FileText className="h-4 w-4 text-[#0F5132]" />
              <h2>4. Terms of Service &amp; Garment Care</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#3E3D39]">
              All prices listed on Paragon Falcon are in Pakistani Rupees (PKR). Slight tone variations may occur between studio screens and natural daylight. To keep 280-440 GSM cotton fabrics and pigment washes looking sharp, always machine wash cold inside-out, avoid bleach or tumble dryers, and dry in shade.
            </p>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2DA] pt-8">
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111] underline underline-offset-8"
          >
            ← Back to Drop 01
          </Link>
          <a
            href={buildWhatsAppUrl("Salam Paragon Falcon! I have a question regarding store policies.")}
            target="_blank"
            rel="noreferrer"
            className="bg-[#111111] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
          >
            WhatsApp Support ({BRAND.whatsappDisplay})
          </a>
        </div>
      </div>
    </StoreShell>
  );
}
