"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calculator,
  ClipboardCheck,
  ExternalLink,
  Factory,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  Rocket,
  ShoppingBag,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Executive Pulse", icon: LayoutDashboard },
  { href: "/admin/sheet", label: "China Margin Sheet", icon: FileSpreadsheet },
  { href: "/admin/orders", label: "Dropship Orders", icon: ShoppingBag },
  { href: "/admin/ads", label: "Meta Ads & Reels Kit", icon: Megaphone },
  { href: "/admin/deploy", label: "Go-Live Launchpad", icon: Rocket },
  { href: "/admin/inventory", label: "Catalog & Pricing", icon: Package },
  { href: "/admin/calculator", label: "Landed Cost Calc", icon: Calculator },
  { href: "/admin/suppliers", label: "Suppliers & RFQ", icon: Factory },
  { href: "/admin/launch", label: "90-Day Plan & Budget", icon: ClipboardCheck },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAF8] text-[#111111]">
      {/* Dark Minimalist Left Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#111111] text-[#E5E2DA] lg:flex">
        <div>
          <div className="border-b border-[#252522] px-6 py-6">
            <Link
              href="/admin"
              className="font-serif text-2xl font-semibold tracking-[0.26em] text-white"
            >
              ALQASMI
            </Link>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#8E8C84]">
              Founder Operations Hub
            </p>
          </div>

          <nav className="mt-4 space-y-1 px-3">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium tracking-[0.04em] transition-colors ${
                    active
                      ? "bg-white text-[#111111]"
                      : "text-[#B5B2A8] hover:bg-[#1E1E1B] hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#252522] p-4">
          <Link
            href="/"
            className="flex items-center justify-between border border-[#2D2D29] px-3.5 py-2.5 text-[11px] font-medium text-[#E5E2DA] transition-colors hover:border-white hover:text-white"
          >
            <span>View Live Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-3.5 py-2 text-[11px] text-[#8E8C84] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar (includes mobile nav) */}
        <header className="sticky top-0 z-30 border-b border-[#E5E2DA] bg-[#FAFAF8]/95 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">
            <div>
              <h1 className="font-serif text-2xl font-medium tracking-tight text-[#111111] sm:text-3xl">
                {title}
              </h1>
              <p className="text-xs text-[#5C5B56]">{subtitle}</p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 border border-[#D8D4CA] bg-white px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111] hover:border-[#111111]"
              >
                Live Store
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Mobile Horizontal Nav */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[#E5E2DA] px-4 py-2 lg:hidden">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 px-3 py-1.5 text-[11px] font-medium ${
                    active
                      ? "bg-[#111111] text-white"
                      : "bg-[#F3F2EE] text-[#5C5B56]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
