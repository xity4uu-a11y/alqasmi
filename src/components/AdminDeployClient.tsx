"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Rocket,
} from "lucide-react";

export interface DeployCheck {
  key: string;
  label: string;
  configured: boolean;
  envVar: string;
  requiredForLive: boolean;
  description: string;
  signupUrl: string;
  signupLabel: string;
}

const ENV_TEMPLATE = `NEXT_PUBLIC_SITE_URL=https://alqasmi.vercel.app
ALQASMI_ADMIN_PASSCODE=CHANGE_TO_YOUR_STRONG_PASSCODE
ALQASMI_SESSION_SECRET=replace-with-64-char-random-secret
DATABASE_URL=postgresql://user:pass@host/neondb?sslmode=require
SAFEPAY_ENV=sandbox
SAFEPAY_API_KEY=sec_...
SAFEPAY_WEBHOOK_SECRET=whsec_...
CJ_API_KEY=your_cjdropshipping_api_key
RESEND_API_KEY=re_...
FOUNDER_ALERT_EMAIL=you@gmail.com
ORDER_WEBHOOK_URL=
NEXT_PUBLIC_META_PIXEL_ID=`;

export function AdminDeployClient({ checks }: { checks: DeployCheck[] }) {
  const [copied, setCopied] = useState(false);
  const readyCount = checks.filter((c) => c.configured).length;

  const copyEnv = () => {
    navigator.clipboard?.writeText(ENV_TEMPLATE);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Readiness Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#111111] bg-[#111111] p-6 text-white">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6EE7B7]">
            <Rocket className="h-4 w-4" />
            <span>Production Go-Live Readiness</span>
          </div>
          <h2 className="mt-2 font-serif text-3xl font-medium">
            {readyCount} of {checks.length} Production Integrations Active
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs text-[#C9C6BE]">
            Your storefront works on Vercel immediately for preview &amp; testing. Connect the free-tier services below in Vercel Environment Variables to accept live online card payments, auto-push orders to CJdropshipping, receive instant sale emails, and persist orders permanently in Cloud Postgres.
          </p>
        </div>

        <button
          type="button"
          onClick={copyEnv}
          className="inline-flex items-center gap-2 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]"
        >
          {copied ? <Check className="h-4 w-4 text-[#0F5132]" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied .env Template" : "Copy Vercel .env Template"}
        </button>
      </div>

      {/* Live Integration Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {checks.map((c) => (
          <div key={c.key} className="border border-[#E5E2DA] bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {c.configured ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0F5132]" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
                )}
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">{c.label}</h3>
                  <code className="font-mono text-[10px] text-[#5C5B56]">{c.envVar}</code>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                  c.configured
                    ? "bg-[#0F5132]/10 text-[#0F5132]"
                    : c.requiredForLive
                    ? "bg-amber-100 text-amber-900"
                    : "bg-[#F3F2EE] text-[#5C5B56]"
                }`}
              >
                {c.configured ? "Connected" : c.requiredForLive ? "Recommended" : "Optional"}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#5C5B56]">{c.description}</p>

            <div className="mt-4 flex items-center justify-between border-t border-[#E5E2DA] pt-3">
              <a
                href={c.signupUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0B57D0] hover:underline"
              >
                {c.signupLabel}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Step-by-Step Live Launch Sequence */}
      <div className="border border-[#E5E2DA] bg-white p-6">
        <h3 className="font-serif text-2xl font-medium text-[#111111]">
          4-Step Live Launch Sequence (30 Minutes Total)
        </h3>
        <ol className="mt-4 space-y-3 text-xs text-[#3E3D39]">
          <li>
            <strong>1. Deploy to Vercel:</strong> Sign in to the Vercel plugin in chat (or run{" "}
            <code className="font-mono bg-[#F3F2EE] px-1.5 py-0.5">vercel --prod</code>) to get your instant live HTTPS URL (`alqasmi.vercel.app`) — then connect your `.pk` or `.com` domain.
          </li>
          <li>
            <strong>2. Attach Free Cloud Postgres (Neon or Supabase):</strong> Copy your{" "}
            <code className="font-mono bg-[#F3F2EE] px-1.5 py-0.5">DATABASE_URL</code> into Vercel Settings → Environment Variables. ALQASMI automatically creates cloud tables and mirrors every live order durably.
          </li>
          <li>
            <strong>3. Activate Automated Payments &amp; Alerts:</strong> Add{" "}
            <code className="font-mono bg-[#F3F2EE] px-1.5 py-0.5">RESEND_API_KEY</code> +{" "}
            <code className="font-mono bg-[#F3F2EE] px-1.5 py-0.5">FOUNDER_ALERT_EMAIL</code> for instant sale emails, and add{" "}
            <code className="font-mono bg-[#F3F2EE] px-1.5 py-0.5">SAFEPAY_API_KEY</code> once your Safepay Pakistan merchant account approves (JazzCash, EasyPaisa &amp; Meezan IBFT already work immediately with zero approval wait!).
          </li>
          <li>
            <strong>4. Paste Meta Pixel &amp; Turn On Rs 1,500/day Ads:</strong> Add{" "}
            <code className="font-mono bg-[#F3F2EE] px-1.5 py-0.5">NEXT_PUBLIC_META_PIXEL_ID</code>, download the 4 creatives from <strong>Meta Ads &amp; Reels Kit</strong>, and launch your Karachi/Lahore/Islamabad campaign!
          </li>
        </ol>
      </div>
    </div>
  );
}
