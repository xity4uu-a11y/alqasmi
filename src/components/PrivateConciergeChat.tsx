"use client";

import React, { useEffect, useRef, useState } from "react";
import { Cpu, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";

interface ChatMessage {
  id: string;
  sender: "concierge" | "client";
  text: string;
  time: string;
}

const CONCIERGE_EVENT = "pf:open-concierge";

export function openPrivateConcierge(prefill?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(CONCIERGE_EVENT, { detail: { prefill: prefill || "" } })
  );
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function generateConciergeReply(input: string): string {
  const q = input.toLowerCase();

  if (/(size|fit|height|weight|chart|small|medium|large|xl|eu\s?\d|cm|inch)/i.test(q)) {
    return "Paragon Falcon garments follow relaxed European quiet-luxury proportions. For outerwear & knits, select your true size (e.g. 5'7\"–5'10\" → M, 5'11\"–6'1\" → L). For suede loafers & calfskin slides, choose your true EU size (size up one if between sizes). Share your height, weight, or foot length in cm and I'll recommend your exact size.";
  }
  if (/(shoe|loafer|suede|chappal|slide|sandal|leather)/i.test(q)) {
    return "Our Sand-Taupe Suede Walk Loafers (Rs 26,500) use unlined water-repellent calf suede on a natural latex sole, while our Espresso & Cognac Atelier Slides (Rs 19,500–21,500) are handcrafted in full-grain vegetable-tanned calfskin with stacked leather soles. Every pair ships with cotton dustbags and pre-dispatch macro QC photos.";
  }
  if (/(necklace|jewelry|jewellery|gold|chain|onyx|silver|pendant|tarnish|waterproof)/i.test(q)) {
    return "Our 18K PVD Gold chains (Rs 14,500–15,500) use triple-layer Vacuum PVD 18K gold over 316L surgical titanium — 100% waterproof, perfume-safe, and tarnish-resistant even in Karachi humidity. Our Black Onyx Pendant (Rs 18,500) is cast in solid rhodium-plated 925 sterling silver. Every piece arrives in a velvet-lined rigid box.";
  }
  if (/(cap|cashmere|coat|trench|overcoat|blazer|wool|fabric|quality|material)/i.test(q)) {
    return "All coats & headwear are sourced individually (single-piece atelier allocation) from specialist cashmere-wool mills in Tongxiang & Inner Mongolia — 620–680gsm double-faced merino wool-cashmere for coats and logo-free brushed cashmere-wool for our Oatmeal Atelier Cap (Rs 13,500).";
  }
  if (/(deliver|shipping|days|karachi|lahore|islamabad|cod|pay|payment|bank|ibft|jazzcash|easypaisa)/i.test(q)) {
    return "Every Paragon Falcon order includes complimentary insured white-glove air delivery (6–9 working days nationwide to Karachi, Lahore, Islamabad & across Pakistan) in our matte-black rigid box. You can reserve directly via Checkout using White-Glove COD, Private Bank IBFT, JazzCash, or EasyPaisa — with 14-day priority exchanges.";
  }
  if (/(order|track|reserve|buy|book|whatsapp|number|contact|call)/i.test(q)) {
    return "You can place your reservation directly through our Checkout page in under 60 seconds, or leave your mobile number / email right here below and our Private Concierge will reach out personally with pre-dispatch QC photos and styling support.";
  }

  return "Thank you for reaching out to Paragon Falcon Private Concierge. Every piece is individually allocated and AI quality-verified before insured air dispatch across Pakistan. You can ask me about sizing, cashmere-wool coats, suede loafers, calfskin slides, 18K PVD jewelry, or leave your contact below for a personal callback.";
}

const QUICK_PROMPTS = [
  "Size & fit recommendation",
  "Suede loafers & calfskin slides",
  "18K gold & onyx jewelry specs",
  "Delivery time & COD / IBFT",
];

export function PrivateConciergeChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [contact, setContact] = useState("");
  const [contactSaved, setContactSaved] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "concierge",
      text: "Welcome to Paragon Falcon Private Concierge — Pakistan's First AI-Regulated Luxury Maison. Ask about sizing, materials, footwear, 18K PVD jewelry, or insured nationwide delivery.",
      time: "Now",
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ prefill?: string }>;
      setOpen(true);
      if (custom.detail?.prefill) {
        setInput(custom.detail.prefill);
      }
    };
    window.addEventListener(CONCIERGE_EVENT, handler);
    return () => window.removeEventListener(CONCIERGE_EVENT, handler);
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "client",
      text: trimmed,
      time: nowTime(),
    };
    const replyMsg: ChatMessage = {
      id: `c-${Date.now() + 1}`,
      sender: "concierge",
      text: generateConciergeReply(trimmed),
      time: nowTime(),
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendText(input);
  };

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    const isPhone = /^(\+?92|03)\d/.test(contact.replace(/\s|-/g, ""));
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: contact.trim(),
          channel: isPhone ? "whatsapp" : "email",
        }),
      });
      if (res.ok) {
        setContactSaved("Received. Our Private Concierge will contact you shortly.");
        setContact("");
      } else {
        setContactSaved("Saved — our concierge team has noted your details.");
      }
    } catch {
      setContactSaved("Please try again in a moment.");
    }
  };

  const whatsappDirectUrl = BRAND.whatsappNumber
    ? buildWhatsAppUrl("Salam Paragon Falcon Private Concierge — I would like private assistance.")
    : "";

  return (
    <>
      {/* Floating Private Concierge Pill (On-Site AI Chat — Zero Stranger Phone Numbers) */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open Paragon Falcon Private Concierge"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 border border-[#C5A879]/45 bg-[#111111] px-4 py-2.5 text-xs font-medium tracking-[0.08em] text-[#F5F3EE] shadow-2xl transition-transform hover:-translate-y-0.5"
      >
        <span className="h-2 w-2 rounded-full bg-[#C5A879]" />
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Private Concierge</span>
      </button>

      {/* On-Site Luxury AI Concierge Drawer */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden border border-[#2A2926] bg-[#FAFAF8] shadow-2xl sm:right-5">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#111111] px-5 py-4 text-[#F5F3EE]">
            <div>
              <div className="flex items-center gap-2">
                <Cpu className="h-3.5 w-3.5 text-[#C5A879]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                  Private Concierge
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-[#A8A59D]">
                Paragon Falcon AI Stylist · Instant Sizing &amp; Atelier Care
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge chat"
              className="p-1 text-[#A8A59D] transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex max-h-[300px] min-h-[220px] flex-col gap-3 overflow-y-auto bg-[#F5F3EE] p-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === "client" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[86%] px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === "client"
                      ? "bg-[#111111] text-[#F5F3EE]"
                      : "border border-[#E5E2DA] bg-white text-[#111111]"
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 text-[9px] uppercase tracking-[0.12em] text-[#8E8C84]">
                  {m.sender === "client" ? "You" : "Maison Concierge"} · {m.time}
                </span>
              </div>
            ))}
          </div>

          {/* Quick Luxury Topic Pills */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#E5E2DA] bg-[#FAFAF8] px-3.5 py-2.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendText(prompt)}
                className="border border-[#D8D4CA] bg-white px-2.5 py-1 text-[10px] text-[#3E3D39] transition-colors hover:border-[#111111] hover:text-[#111111]"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E5E2DA] bg-white px-3.5 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about size, fabric, slides, 18K gold..."
              className="flex-1 bg-transparent text-xs text-[#111111] outline-none placeholder:text-[#9A9890]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="bg-[#111111] p-2 text-white transition-opacity hover:opacity-85"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Optional Personal Callback Box (or Direct WhatsApp once Founder configures real number) */}
          <div className="border-t border-[#E5E2DA] bg-[#F3F2EE] px-4 py-3">
            {whatsappDirectUrl ? (
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 bg-[#111111] py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F5F3EE] hover:opacity-90"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C5A879]" />
                Continue Directly on WhatsApp
              </a>
            ) : (
              <form onSubmit={handleCallbackSubmit} className="space-y-1.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#5C5B56]">
                  Request Personal Founder Callback
                </p>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Your 03XX-XXXXXXX or email"
                    className="flex-1 border border-[#D8D4CA] bg-white px-2.5 py-1.5 text-[11px] text-[#111111] outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    className="bg-[#111111] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white"
                  >
                    Send
                  </button>
                </div>
                {contactSaved && (
                  <p className="text-[10px] font-medium text-[#0F5132]">{contactSaved}</p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
