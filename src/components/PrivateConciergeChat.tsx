"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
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

  if (/(size|fit|height|weight|chart|small|medium|large|xl|waist|cm|inch)/i.test(q)) {
    return "Our tees, hoodies, and overshirts have a clean relaxed boxy fit (5'6\"–5'10\" → M, 5'11\"–6'1\" → L). Trousers match standard waist sizes: S (28–30), M (31–32), L (33–34), XL (35–36). Share your height and weight or tap WhatsApp below (+92 321 1754734) and we'll confirm your exact size in 2 minutes.";
  }
  if (/(tee|shirt|t-shirt|gsm|cotton|trouser|pant|cargo|chino|polo|hoodie|fabric|quality)/i.test(q)) {
    return "All Paragon Falcon tees are cut in heavyweight 280GSM combed cotton jersey with structured ribbed collars (Rs 2,850–3,250), and our wide-leg pleated & cargo trousers use breathable 310GSM cotton-twill (Rs 4,950–5,850) — finished with our matte-black woven Paragon Falcon label.";
  }
  if (/(deliver|shipping|days|karachi|lahore|islamabad|cod|pay|payment|bank|ibft|jazzcash|easypaisa|stock)/i.test(q)) {
    return "All Drop 01 pieces ship directly from our Pakistan fulfillment hub via PostEx & TCS: 1–2 working days in Karachi/Hyderabad and 2–4 working days across Lahore, Islamabad & nationwide. Free Express Delivery on orders above Rs 5,000 (Rs 250 flat below), with Cash on Delivery, JazzCash, EasyPaisa & Bank IBFT.";
  }
  if (/(exchange|return|swap|refund|wrong)/i.test(q)) {
    return "We offer 14-day hassle-free size exchanges across Pakistan. Just message us on WhatsApp at +92 321 1754734 with your order number and we arrange a doorstep rider swap in major cities.";
  }

  return "Salam! Welcome to Paragon Falcon Care. All Drop 01 heavyweight tees, wide trousers, polos, and hoodies are in stock in Pakistan with 2–4 day COD delivery. Ask about sizing, fabric GSM, or tap below to chat directly on WhatsApp (+92 321 1754734).";
}

const QUICK_PROMPTS = [
  "Size & fit guide (S–XL)",
  "280GSM tees & wide trousers",
  "2–4 day COD & shipping",
  "14-day easy exchange",
];

export function PrivateConciergeChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "concierge",
      text: "Salam! Welcome to Paragon Falcon Care. Ask about 280GSM tee & trouser sizing, 2–4 day nationwide COD delivery, or tap WhatsApp below to message us directly.",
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

  const whatsappDirectUrl = buildWhatsAppUrl(
    "Salam Paragon Falcon! I need help with sizing or placing an order."
  );

  return (
    <>
      {/* Floating WhatsApp Concierge Pill */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open Paragon Falcon WhatsApp Concierge"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 border border-[#111111] bg-[#111111] px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-[#F5F3EE] shadow-2xl transition-transform hover:-translate-y-0.5"
      >
        <span className="h-2 w-2 rounded-full bg-[#25D366]" />
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Concierge</span>
      </button>

      {/* On-Site Concierge Drawer + Live Direct WhatsApp */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex max-h-[calc(100vh-6rem)] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden border border-[#2A2926] bg-[#FAFAF8] shadow-2xl sm:right-5">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between bg-[#111111] px-5 py-4 text-[#F5F3EE]">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A879]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
                  Paragon Falcon Care
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-[#A8A59D]">
                WhatsApp: {BRAND.whatsappDisplay} · Fast Sizing &amp; COD Help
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
                  {m.sender === "client" ? "You" : "Paragon Falcon"} · {m.time}
                </span>
              </div>
            ))}
          </div>

          {/* Quick Prompts */}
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
              placeholder="Ask about size, 280GSM tees, trousers, COD..."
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

          {/* Direct WhatsApp Button (+92 321 1754734) */}
          <div className="border-t border-[#E5E2DA] bg-[#F3F2EE] px-4 py-3">
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 bg-[#0F5132] py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Chat on WhatsApp ({BRAND.whatsappDisplay})
            </a>
          </div>
        </div>
      )}
    </>
  );
}
