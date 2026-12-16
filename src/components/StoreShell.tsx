"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Instagram,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { BRAND, buildWhatsAppUrl, formatPKR } from "@/lib/constants";
import { BrandMark } from "./BrandMark";
import { useCart } from "./CartContext";
import { PrivateConciergeChat, openPrivateConcierge } from "./PrivateConciergeChat";

const NAV_LINKS = [
  { href: "/shop", label: "Shop All", matchPath: "/shop", matchCategory: "" },
  { href: "/shop?category=men", label: "Men", matchPath: "/shop", matchCategory: "men" },
  { href: "/shop?category=women", label: "Women", matchPath: "/shop", matchCategory: "women" },
  { href: "/shop?category=unisex", label: "Essentials", matchPath: "/shop", matchCategory: "unisex" },
  { href: "/about", label: "Our Craft", matchPath: "/about", matchCategory: null },
  { href: "/shipping", label: "Shipping & COD", matchPath: "/shipping", matchCategory: null },
  { href: "/track", label: "Track Order", matchPath: "/track", matchCategory: null },
];

function DesktopNavLinks({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const currentCategory = (searchParams.get("category") || "").toLowerCase();

  return (
    <nav className="hidden items-center gap-6 lg:flex">
      {NAV_LINKS.map((link) => {
        const active =
          link.matchCategory !== null
            ? pathname === "/shop" && currentCategory === link.matchCategory
            : pathname === link.matchPath;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
              active
                ? "text-[#111111] underline underline-offset-8"
                : "text-[#5C5B56] hover:text-[#111111]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    items,
    isOpen,
    itemCount,
    subtotal,
    openCart,
    closeCart,
    updateQty,
    removeItem,
  } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [newsletterContact, setNewsletterContact] = useState("");
  const [newsletterMsg, setNewsletterMsg] = useState("");

  const freeShippingRemaining = Math.max(0, BRAND.freeShippingThreshold - subtotal);
  const freeShippingPct = Math.min(100, Math.round((subtotal / BRAND.freeShippingThreshold) * 100));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery("");
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterContact.trim()) return;
    const isPhone = /^(\+?92|03)\d/.test(newsletterContact.replace(/\s|-/g, ""));
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: newsletterContact.trim(),
          channel: isPhone ? "whatsapp" : "email",
        }),
      });
      const data = await res.json();
      setNewsletterMsg(
        res.ok
          ? "Subscribed! You'll get early access to Paragon Falcon drops."
          : data.error || "Unable to subscribe right now."
      );
      if (res.ok) setNewsletterContact("");
    } catch {
      setNewsletterMsg("Unable to subscribe right now.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF8] text-[#111111]">
      {/* Top Announcement Bar */}
      <div className="bg-[#111111] px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-[#E9E6DE]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <span>Drop 01 · In Stock in Pakistan</span>
          <span className="hidden text-[#5C5952] sm:inline">·</span>
          <span className="text-[#C5A879]">Free Delivery Above Rs 5,000</span>
          <span className="hidden text-[#5C5952] md:inline">·</span>
          <span className="hidden md:inline">2–4 Day COD · 14-Day Easy Exchange</span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5E2DA] bg-[#FAFAF8]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="p-1 text-[#111111] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" aria-label="Paragon Falcon Home" className="shrink-0">
              <BrandMark variant="dark" size="md" />
            </Link>

            <Suspense
              fallback={
                <nav className="hidden items-center gap-6 lg:flex">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.18em] text-[#5C5B56] hover:text-[#111111]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              }
            >
              <DesktopNavLinks pathname={pathname} />
            </Suspense>
          </div>

          {/* Right: WhatsApp Support + Search + Bag */}
          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href={buildWhatsAppUrl("Salam Paragon Falcon! I need quick sizing or order help.")}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 whitespace-nowrap border border-[#111111]/20 bg-[#111111]/[0.03] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white xl:inline-flex"
            >
              <MessageCircle className="h-3 w-3 text-[#0F5132]" />
              WhatsApp
            </a>

            <button
              type="button"
              onClick={() => setSearchOpen((s) => !s)}
              aria-label="Search catalog"
              className="p-1.5 text-[#111111] transition-opacity hover:opacity-65"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="relative flex items-center gap-1.5 p-1.5 text-[#111111] transition-opacity hover:opacity-65"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <span className="font-mono text-xs font-medium tabular-nums">({itemCount})</span>
            </button>
          </div>
        </div>

        {/* Inline Search Drawer */}
        {searchOpen && (
          <div className="border-t border-[#E5E2DA] bg-white px-4 py-3.5">
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-2xl items-center gap-3"
            >
              <Search className="h-4 w-4 text-[#5C5B56]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 280GSM boxy tee, pleated trousers, cargo, knit polo, hoodie..."
                className="flex-1 bg-transparent text-sm text-[#111111] outline-none placeholder:text-[#9A9890]"
              />
              <button
                type="submit"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#111111]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-[#5C5B56]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 flex-col bg-[#FAFAF8] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-4">
              <BrandMark variant="dark" size="sm" />
              <button type="button" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-medium uppercase tracking-[0.18em] text-[#111111]"
                >
                  {link.label}
                </Link>
              ))}
              <a
                href={buildWhatsAppUrl("Salam Paragon Falcon! I need help with sizing or ordering.")}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center gap-2 text-left text-xs font-medium uppercase tracking-[0.18em] text-[#0F5132]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {BRAND.whatsappDisplay}
              </a>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Clean High-Street Footer */}
      <footer className="border-t border-[#232220] bg-[#0D0D0C] text-[#E8E6DF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <BrandMark variant="light" size="md" />
            <p className="mt-4 text-xs leading-relaxed text-[#A3A19A]">
              Contemporary Pakistani high-street essentials. Heavyweight 280GSM boxy tees, double-pleated wide trousers, relaxed cargos, and knit layers stocked locally for fast 2–4 day nationwide COD delivery.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-white transition-opacity hover:opacity-75"
              >
                <Instagram className="h-4 w-4" />
                {BRAND.instagramHandle}
              </a>
              <a
                href={buildWhatsAppUrl("Salam Paragon Falcon! I have a question about Drop 01.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#C5A879] transition-opacity hover:opacity-80"
              >
                <MessageCircle className="h-4 w-4" />
                {BRAND.whatsappDisplay}
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
              Drop 01 Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A3A19A]">
              <li><Link href="/shop" className="hover:text-white">Shop All 18 Pieces</Link></li>
              <li><Link href="/shop?category=men" className="hover:text-white">Men&apos;s Edit — Tees &amp; Trousers (8)</Link></li>
              <li><Link href="/shop?category=women" className="hover:text-white">Women&apos;s Edit (6)</Link></li>
              <li><Link href="/shop?category=unisex" className="hover:text-white">Everyday Essentials (4)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A3A19A]">
              <li><Link href="/track" className="hover:text-white">Track Your Parcel</Link></li>
              <li><Link href="/shipping" className="hover:text-white">2-4 Day Delivery &amp; COD</Link></li>
              <li><Link href="/policies" className="hover:text-white">Returns, Privacy &amp; Terms</Link></li>
              <li><Link href="/about" className="hover:text-white">About Paragon Falcon</Link></li>
              <li className="pt-1 text-[#7D7B74]">Mon-Sat 10 AM - 8 PM · {BRAND.whatsappDisplay}</li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
              Drop Alerts &amp; Early Access
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-[#A3A19A]">
              Join via WhatsApp or email for early access to restocks, limited colorways, and Drop 02 releases.
            </p>
            <form onSubmit={handleNewsletter} className="mt-4 flex">
              <input
                type="text"
                required
                value={newsletterContact}
                onChange={(e) => setNewsletterContact(e.target.value)}
                placeholder="Email or 03XX-XXXXXXX"
                className="w-full border border-[#323230] bg-[#161614] px-3 py-2.5 text-xs text-white outline-none placeholder:text-[#706E68] focus:border-[#C5A879]"
              />
              <button
                type="submit"
                className="bg-[#F5F3EE] px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111] transition-opacity hover:opacity-90"
              >
                Join
              </button>
            </form>
            {newsletterMsg && (
              <p className="mt-2 text-[11px] text-[#C5A879]">{newsletterMsg}</p>
            )}

            <div className="mt-6 flex flex-wrap gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#A3A19A]">
              <span className="border border-[#2C2C2A] px-2 py-1">Cash on Delivery</span>
              <span className="border border-[#2C2C2A] px-2 py-1">JazzCash</span>
              <span className="border border-[#2C2C2A] px-2 py-1">EasyPaisa</span>
              <span className="border border-[#2C2C2A] px-2 py-1">Bank IBFT</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#1F1F1D] px-4 py-5 text-center text-[11px] text-[#7D7B74]">
          © {new Date().getFullYear()} PARAGON FALCON PAKISTAN. Karachi Pick-Pack-Ship Hub · Nationwide PostEx &amp; TCS COD.
        </div>
      </footer>

      {/* On-Site WhatsApp Concierge Chat Widget */}
      <PrivateConciergeChat />

      {/* Slide-Over Shopping Bag Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px]" onClick={closeCart} />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAFAF8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] px-6 py-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#111111]">
                Shopping Bag ({itemCount})
              </h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close bag"
                className="p-1 text-[#5C5B56] hover:text-[#111111]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Delivery Progress Bar (Rs 5,000 threshold) */}
            <div className="border-b border-[#E5E2DA] bg-[#F3F2EE] px-6 py-3">
              {freeShippingRemaining === 0 ? (
                <p className="text-[11px] font-medium text-[#0F5132]">
                  ✓ Unlocked! Free Nationwide Express Delivery across Pakistan
                </p>
              ) : (
                <p className="text-[11px] font-medium text-[#111111]">
                  Add {formatPKR(freeShippingRemaining)} more to unlock{" "}
                  <span className="text-[#0F5132]">Free Nationwide Delivery</span>
                </p>
              )}
              <div className="mt-2 h-1 w-full bg-[#DFDCD4]">
                <div
                  className="h-full bg-[#111111] transition-all duration-300"
                  style={{ width: `${freeShippingPct}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-8 w-8 text-[#B5B2A8]" />
                  <p className="mt-4 font-serif text-2xl text-[#111111]">Your shopping bag is empty</p>
                  <p className="mt-1 text-xs text-[#5C5B56]">
                    Explore 280GSM heavyweight boxy tees, double-pleated wide trousers, relaxed cargos, and knit polos.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-6 bg-[#111111] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-white"
                  >
                    Shop Drop 01
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E2DA]">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.size}-${item.color}`}
                      className="flex gap-4 py-4 first:pt-0"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-24 w-20 shrink-0 bg-[#F3F2EE] object-cover object-top"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="text-xs font-medium text-[#111111] hover:underline"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 text-[11px] text-[#5C5B56]">
                              {item.color} · {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.size, item.color)}
                            className="text-[#8E8C84] hover:text-[#111111]"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#D8D4CA] bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.productId, item.size, item.color, item.qty - 1)
                              }
                              className="px-2 py-1 text-[#5C5B56] hover:text-[#111111]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 font-mono text-xs tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.productId, item.size, item.color, item.qty + 1)
                              }
                              className="px-2 py-1 text-[#5C5B56] hover:text-[#111111]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="font-mono text-xs font-medium tabular-nums">
                            {formatPKR(item.pricePkr * item.qty)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E5E2DA] bg-white p-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#5C5B56]">Subtotal</span>
                  <span className="font-mono font-semibold tabular-nums text-[#111111]">
                    {formatPKR(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#7D7B74]">
                  {freeShippingRemaining === 0
                    ? "Free Express COD Delivery · Ships in 2–4 working days."
                    : `Flat Rs ${BRAND.standardShippingPkr} shipping · Cash on Delivery & 14-day exchange.`}
                </p>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="mt-4 flex w-full items-center justify-center gap-2 bg-[#111111] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90"
                >
                  Proceed to Checkout (COD / Online)
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <a
                  href={buildWhatsAppUrl(
                    `Salam Paragon Falcon! I'd like to order: ${items
                      .map((i) => `${i.name} (${i.color}, ${i.size}) x${i.qty}`)
                      .join(", ")} — Subtotal ${formatPKR(subtotal)}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-2 border border-[#111111] py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111] transition-colors hover:bg-[#F3F2EE]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#0F5132]" />
                  Order Directly on WhatsApp
                </a>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
