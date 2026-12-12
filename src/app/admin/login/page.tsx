"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("ALQASMI2026");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e?: React.FormEvent, overrideCode?: string) => {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: overrideCode ?? passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid passcode.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not sign in.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAF8] px-4 py-12">
      <div className="w-full max-w-md border border-[#E5E2DA] bg-white p-8 shadow-sm sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#5C5B56] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>

        <div className="mt-6 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F5132]">
          <ShieldCheck className="h-4 w-4" />
          <span>Founder Operations Portal</span>
        </div>

        <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111]">
          ALQASMI Ops Hub
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#5C5B56]">
          Manage live Pakistan COD/JazzCash orders, inventory stock, China landed-cost margins, Alibaba/1688 suppliers, and your 90-day launch plan.
        </p>

        <form onSubmit={handleLogin} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5B56]">
              Founder Passcode
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8C84]" />
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] py-3 pl-10 pr-4 font-mono text-sm outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-[#111111] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Signing In..." : "Enter Founder Hub"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E5E2DA] pt-5 text-center text-[11px] text-[#5C5B56]">
          Local demo passcode pre-filled:{" "}
          <span className="font-mono font-semibold text-[#111111]">ALQASMI2026</span>
          <br />
          <span className="text-[#8E8C84]">
            Override in production via <code className="font-mono">ALQASMI_ADMIN_PASSCODE</code>
          </span>
        </div>
      </div>
    </div>
  );
}
