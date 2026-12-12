"use client";

import React, { useState } from "react";
import { Check, Copy, GraduationCap, X } from "lucide-react";
import { PAKISTAN_UNIVERSITIES } from "@/lib/constants";
import { useCart } from "./CartContext";

interface StudentPassModalProps {
  open: boolean;
  onClose: () => void;
}

export function StudentPassModal({ open, onClose }: StudentPassModalProps) {
  const { setPromoCode } = useCart();
  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState(PAKISTAN_UNIVERSITIES[0]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [issuedCode, setIssuedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/student-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          university,
          universityEmail: email,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not verify student pass.");
      } else {
        setIssuedCode(data.code);
        setPromoCode(data.code);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!issuedCode) return;
    navigator.clipboard?.writeText(issuedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
      <div className="relative w-full max-w-md border border-[#E5E2DA] bg-[#FAFAF8] p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close student pass modal"
          className="absolute right-4 top-4 p-1.5 text-[#5C5B56] transition-colors hover:text-[#111111]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#0F5132]">
          <GraduationCap className="h-4 w-4" />
          <span>Campus Exclusive · 15% Off</span>
        </div>

        <h2 className="font-serif text-3xl font-medium tracking-tight text-[#111111]">
          Paragon Falcon Student Pass
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5C5B56]">
          Instant 15% off Drop 01 for Pakistani university students. Generates a live personal checkout code immediately.
        </p>

        {issuedCode ? (
          <div className="mt-6 border border-[#0F5132]/30 bg-[#0F5132]/5 p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#0F5132]">
              Pass Activated & Auto-Applied
            </p>
            <div className="mt-2 flex items-center justify-between gap-3 border border-[#0F5132]/25 bg-white px-4 py-3">
              <span className="font-mono text-lg font-semibold tracking-wider text-[#111111]">
                {issuedCode}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#0F5132] hover:opacity-75"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-3 text-xs text-[#5C5B56]">
              We&apos;ve saved this code to your bag so it applies automatically at checkout on any order above Rs 1,200.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full bg-[#111111] py-3 text-xs font-medium uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.15em] text-[#5C5B56]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Hamza Tariq"
                className="w-full border border-[#D8D4CA] bg-white px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.15em] text-[#5C5B56]">
                University / Campus
              </label>
              <select
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full border border-[#D8D4CA] bg-white px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
              >
                {PAKISTAN_UNIVERSITIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.15em] text-[#5C5B56]">
                University Email (.edu.pk or campus email)
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@lums.edu.pk"
                className="w-full border border-[#D8D4CA] bg-white px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
              />
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#111111] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Unlock 15% Student Code"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
