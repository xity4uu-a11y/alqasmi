import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AdminDeployClient, type DeployCheck } from "@/components/AdminDeployClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { isCJConfigured } from "@/lib/cjdropshipping";
import { isPostgresConfigured } from "@/lib/postgres";
import { getSafepayConfig } from "@/lib/safepay";

export const dynamic = "force-dynamic";

export default async function AdminDeployPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const safepay = getSafepayConfig();
  const customPasscode =
    Boolean(process.env.ALQASMI_ADMIN_PASSCODE) &&
    process.env.ALQASMI_ADMIN_PASSCODE !== "ALQASMI2026";

  const checks: DeployCheck[] = [
    {
      key: "postgres",
      label: "Cloud PostgreSQL Database (Neon / Supabase)",
      configured: isPostgresConfigured(),
      envVar: "DATABASE_URL",
      requiredForLive: true,
      description:
        "Persists every real customer order and price edit durably across Vercel serverless deployments. Falls back to SQLite locally.",
      signupUrl: "https://neon.tech",
      signupLabel: "Create Free Neon Postgres →",
    },
    {
      key: "passcode",
      label: "Custom Founder Admin Passcode & Session Secret",
      configured: customPasscode && Boolean(process.env.ALQASMI_SESSION_SECRET),
      envVar: "ALQASMI_ADMIN_PASSCODE, ALQASMI_SESSION_SECRET",
      requiredForLive: true,
      description:
        "Replaces the default local passcode (ALQASMI2026) before publishing your public URL.",
      signupUrl: "https://vercel.com/dashboard",
      signupLabel: "Set in Vercel Env Vars →",
    },
    {
      key: "safepay",
      label: "Safepay Pakistan Online Cards & Wallets",
      configured: safepay.enabled,
      envVar: "SAFEPAY_API_KEY, SAFEPAY_WEBHOOK_SECRET",
      requiredForLive: false,
      description:
        "Accept Visa, Mastercard, PayPak & wallet checkouts straight into your Pakistani bank account. Manual JazzCash, EasyPaisa, IBFT & COD already work out of the box.",
      signupUrl: "https://getsafepay.com",
      signupLabel: "Apply on Safepay Pakistan →",
    },
    {
      key: "cj",
      label: "CJdropshipping Open API v2.0 (1-Click China Order Push)",
      configured: isCJConfigured(),
      envVar: "CJ_API_KEY",
      requiredForLive: false,
      description:
        "Automatically sends customer Pakistan addresses from /admin/orders straight into your CJdropshipping account for SpeedAF/CJPacket dispatch.",
      signupUrl: "https://developers.cjdropshipping.com",
      signupLabel: "Get Free CJ API Key →",
    },
    {
      key: "alerts",
      label: "Instant Founder Sale Email / Webhook Alerts",
      configured: Boolean(
        (process.env.RESEND_API_KEY && process.env.FOUNDER_ALERT_EMAIL) ||
          process.env.ORDER_WEBHOOK_URL
      ),
      envVar: "RESEND_API_KEY, FOUNDER_ALERT_EMAIL or ORDER_WEBHOOK_URL",
      requiredForLive: true,
      description:
        "Emails you (or pings Telegram/Make/Zapier) the instant a customer checks out — including exact profit, Pakistan address & China supplier link.",
      signupUrl: "https://resend.com",
      signupLabel: "Create Free Resend Account (3,000 emails/mo) →",
    },
    {
      key: "pixel",
      label: "Meta / Instagram Ads Pixel Conversion Tracking",
      configured: Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
      envVar: "NEXT_PUBLIC_META_PIXEL_ID",
      requiredForLive: true,
      description:
        "Fires PageView, AddToCart & Purchase events automatically so Meta Ads Manager optimizes for real Pakistani buyers.",
      signupUrl: "https://business.facebook.com/events_manager",
      signupLabel: "Create Meta Pixel →",
    },
  ];

  return (
    <AdminShell
      title="Go-Live Deployment Launchpad"
      subtitle="Connect Cloud Postgres, Safepay Pakistan, CJdropshipping API, Sale Alerts & Meta Pixel for public launch"
    >
      <AdminDeployClient checks={checks} />
    </AdminShell>
  );
}
