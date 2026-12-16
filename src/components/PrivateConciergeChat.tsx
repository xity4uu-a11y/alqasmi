"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, Clock, Mail, MessageCircle, Phone, X } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";

const CONCIERGE_EVENT = "pf:open-concierge";

export function openPrivateConcierge(prefill?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(CONCIERGE_EVENT, { detail: { prefill: prefill || "" } })
  );
}

const QUICK_FAQS = [
  {
    q: "How do Paragon Falcon sizes fit?",
    a: "Our tees and hoodies are cut slightly relaxed with dropped shoulders. Pick your regular Pakistani size for a boxy fit, or size down one for a closer fit. Trousers follow standard waist sizing: S (28-30), M (31-32), L (33-34), XL (35-36).",
  },
  {
    q: "How long does delivery take across Pakistan?",
    a: "Orders ship from our Karachi hub via PostEx and TCS. Delivery takes 1-2 working days in Karachi/Hyderabad and 2-4 working days in Lahore, Islamabad, and other cities. Free delivery on orders above Rs 5,000 (Rs 250 flat below).",
  },
  {
    q: "What if my size does not fit?",
    a: "We offer a straightforward 14-day size exchange. Just send your order number on WhatsApp (+92 321 1754734) and we will swap the size for you.",
  },
];

export function PrivateConciergeChat() {
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ prefill?: string }>;
      setOpen(true);
      setPrefill(custom.detail?.prefill || "");
    };
    window.addEventListener(CONCIERGE_EVENT, handler);
    return () => window.removeEventListener(CONCIERGE_EVENT, handler);
  }, []);

  const whatsappDirectUrl = buildWhatsAppUrl(
    prefill || "Salam Paragon Falcon! I need help with sizing or an order."
  );

  return (
    <>
      {/* Clean Human WhatsApp Support Pill */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open WhatsApp Customer Support"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-4 py-2.5 text-xs font-medium tracking-[0.04em] text-[#F5F3EE] shadow-xl transition-transform hover:-translate-y-0.5"
      >
        <span className="h-2 w-2 rounded-full bg-[#25D366]" />
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Support</span>
      </button>

      {/* Direct Human Support & Quick Sizing Card (Zero Robotic Chatbot Feel) */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex max-h-[calc(100vh-6rem)] w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden border border-[#2A2926] bg-[#FAFAF8] shadow-2xl sm:right-5">
          <div className="flex items-center justify-between bg-[#111111] px-5 py-4 text-[#F5F3EE]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em]">
                Customer Support
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#B8B4AA]">
                <Clock className="h-3 w-3" />
                Mon-Sat, 10:00 AM - 8:00 PM PKT
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support panel"
              className="p-1 text-[#A8A59D] transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto p-4">
            {prefill && (
              <div className="border border-[#DFDCD3] bg-[#F3F2EE] p-3 text-xs text-[#3E3D39]">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E6C64]">
                  Selected Question
                </span>
                <p className="mt-1">{prefill}</p>
              </div>
            )}

            <div className="divide-y divide-[#E5E2DA] border border-[#E5E2DA] bg-white">
              {QUICK_FAQS.map((item, idx) => {
                const expanded = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(expanded ? null : idx)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left text-xs font-medium text-[#111111]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 text-[#5C5B56] transition-transform ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {expanded && (
                      <p className="px-3.5 pb-3 text-xs leading-relaxed text-[#5C5B56]">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 bg-[#0F5132] py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              Message on WhatsApp ({BRAND.whatsappDisplay})
            </a>

            <div className="flex items-center justify-between border-t border-[#E5E2DA] pt-3 text-[11px] text-[#5C5B56]">
              <a
                href={`tel:${BRAND.whatsappNumber}`}
                className="inline-flex items-center gap-1.5 hover:text-[#111111]"
              >
                <Phone className="h-3.5 w-3.5" />
                0321-1754734
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#111111]"
              >
                <Mail className="h-3.5 w-3.5" />
                {BRAND.email}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
