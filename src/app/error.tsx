"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error digest only in client; detailed stacks stay server-side
    if (error.digest) {
      console.error("Page error reference:", error.digest);
    }
  }, [error.digest]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAF8] px-4 py-16 text-center">
      <div className="w-full max-w-md border border-[#E5E2DA] bg-white p-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
          Paragon Falcon
        </p>
        <h1 className="mt-3 font-serif text-3xl font-medium text-[#111111]">
          Something went wrong
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#5C5B56]">
          We hit an unexpected issue loading this page. Please try again or return to the store.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-[#111111] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:opacity-90"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="border border-[#111111] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#111111] hover:bg-[#F3F2EE]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
