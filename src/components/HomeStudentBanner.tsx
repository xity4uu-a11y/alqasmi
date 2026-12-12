"use client";

import React, { useState } from "react";
import { GraduationCap } from "lucide-react";
import { StudentPassModal } from "./StudentPassModal";

export function HomeStudentBanner() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="border-y border-[#E5E2DA] bg-[#F3F2EE]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F5132]">
              <GraduationCap className="h-4 w-4" />
              <span>Pakistan Campus Program</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-[#111111] sm:text-4xl">
              15% Off For University Students. Instantly.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5C5B56]">
              Studying at LUMS, IBA, NUST, FAST, GIKI, NED, UET, or any HEC-recognized campus? Verify in 10 seconds to unlock a personal 15% checkout pass on every Drop 01 piece.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="shrink-0 bg-[#111111] px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90"
          >
            Claim 15% Student Pass
          </button>
        </div>
      </section>
      <StudentPassModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
