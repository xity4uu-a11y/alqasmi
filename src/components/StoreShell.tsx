"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  GraduationCap,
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
import { StudentPassModal } from "./StudentPassModal";

const NAV_LINKS = [
  { href: "/shop", label: "Shop All", matchPath: "/shop", matchCategory: "" },
  { href: "/shop?category=women", label: "Women", matchPath: "/shop", matchCategory: "women" },
  { href: "/shop?category=men", label: "Men", matchPath: "/shop", matchCategory: "men" },
  { href: "/shop?category=unisex", label: "Unisex", matchPath: "/shop", matchCategory: "unisex" },
  { href: "/about", label: "Our Craft", matchPath: "/about", matchCategory: null },
  { href: "/shipping", label: "Shipping", matchPath: "/shipping", matchCategory: null },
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
            className={`text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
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
  const [studentModalOpen, setStudentModalOpen] = useState(false);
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
      setNewsletterMsg(data.message || data.error || "Subscribed.");
      if (res.ok) setNewsletterContact("");
    } catch {
      setNewsletterMsg("Could not subscribe right now.");
    }
  };

  const navLinks = NAV_LINKS;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF8] text-[#111111]">
      {/* Top Announcement Bar */}
      <div className="bg-[#111111] px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-[#F3F2EE]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1">
          <span>Free Nationwide Delivery Above {formatPKR(BRAND.freeShippingThreshold)}</span>
          <span className="hidden text-[#6E6C66] sm:inline">·</span>
          <button
            type="button"
            onClick={() => setStudentModalOpen(true)}
            className="underline decoration-[#9A7B4F] underline-offset-4 transition-opacity hover:opacity-80"
          >
            15% University Student Pass
          </button>
          <span className="hidden text-[#6E6C66] md:inline">·</span>
          <span className="hidden md:inline">COD · JazzCash · EasyPaisa · 14-Day Exchange</span>
        </div>
      </div>

      {/* Main Sticky Customer Header — Zero Internal Admin Links */}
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

            <Link href="/" aria-label="Paragon Falcon Home">
              <BrandMark variant="dark" size="md" />
            </Link>

            <Suspense
              fallback={
                <nav className="hidden items-center gap-6 lg:flex">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#5C5B56] hover:text-[#111111]"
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

          {/* Right: Customer Shopping Actions Only */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setStudentModalOpen(true)}
              className="hidden items-center gap-1.5 border border-[#0F5132]/30 bg-[#0F5132]/5 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#0F5132] transition-colors hover:bg-[#0F5132] hover:text-white xl:inline-flex"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              15% Student
            </button>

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
          <div className="border-t border-[#E5E2DA] bg-white px-4 py-3">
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
                placeholder="Search wool trench, tailored blazer, linen camp shirt, suede bomber, 450gsm hoodie..."
                className="flex-1 bg-transparent text-sm text-[#111111] outline-none placeholder:text-[#9A9890]"
              />
              <button
                type="submit"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111]"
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
            className="fixed inset-0 bg-black/40"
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
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-medium uppercase tracking-[0.18em] text-[#111111]"
                >
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setStudentModalOpen(true);
                }}
                className="mt-2 flex items-center gap-2 text-left text-xs font-medium uppercase tracking-[0.18em] text-[#0F5132]"
              >
                <GraduationCap className="h-4 w-4" />
                15% Student Pass
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E5E2DA] bg-[#111111] text-[#E8E6DF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <BrandMark variant="light" size="md" />
            <p className="mt-4 text-xs leading-relaxed text-[#A3A19A]">
              Contemporary Pakistani high-street essentials crafted in heavyweight fabrics and delivered direct-to-consumer across Pakistan — up to 40% below traditional mall retail.
            </p>
            <div className="mt-5 flex items-center gap-4">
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
                href={buildWhatsAppUrl("Salam Paragon Falcon! I have a question about sizing or Drop 01.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#6EE7B7] transition-opacity hover:opacity-80"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A3A19A]">
              <li><Link href="/shop" className="hover:text-white">Drop 01 — All 21 Pieces</Link></li>
              <li><Link href="/shop?category=women" className="hover:text-white">Women&apos;s Edit (8)</Link></li>
              <li><Link href="/shop?category=men" className="hover:text-white">Men&apos;s Edit (8)</Link></li>
              <li><Link href="/shop?category=unisex" className="hover:text-white">Unisex Heavyweights (5)</Link></li>
              <li>
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(true)}
                  className="text-[#6EE7B7] hover:underline"
                >
                  University Student 15% Pass
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              Client Care · Pakistan
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A3A19A]">
              <li><Link href="/track" className="hover:text-white">Track Your Order Live</Link></li>
              <li><Link href="/shipping" className="hover:text-white">Delivery, COD &amp; 14-Day Exchange</Link></li>
              <li><Link href="/about" className="hover:text-white">Our Craft &amp; Direct Sourcing</Link></li>
              <li className="pt-1 text-[#7D7B74]">{BRAND.whatsappDisplay} · {BRAND.email}</li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              Drop 02 Early Access
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-[#A3A19A]">
              Join with your email or Pakistani WhatsApp number for early drop alerts &amp; instant 10% off (<span className="font-mono text-white">FALCON10</span>).
            </p>
            <form onSubmit={handleNewsletter} className="mt-4 flex">
              <input
                type="text"
                required
                value={newsletterContact}
                onChange={(e) => setNewsletterContact(e.target.value)}
                placeholder="Email or 0300-XXXXXXX"
                className="w-full border border-[#323230] bg-[#1A1A18] px-3 py-2.5 text-xs text-white outline-none placeholder:text-[#706E68] focus:border-white"
              />
              <button
                type="submit"
                className="bg-white px-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#111111] transition-opacity hover:opacity-90"
              >
                Join
              </button>
            </form>
            {newsletterMsg && (
              <p className="mt-2 text-[11px] text-[#6EE7B7]">{newsletterMsg}</p>
            )}

            <div className="mt-6 flex flex-wrap gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[#A3A19A]">
              <span className="border border-[#2C2C2A] px-2 py-1">COD</span>
              <span className="border border-[#2C2C2A] px-2 py-1">JazzCash</span>
              <span className="border border-[#2C2C2A] px-2 py-1">EasyPaisa</span>
              <span className="border border-[#2C2C2A] px-2 py-1">IBFT Bank</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#242422] px-4 py-5 text-center text-[11px] text-[#7D7B74]">
          © {new Date().getFullYear()} PARAGON FALCON Apparel Pakistan. Karachi · Lahore · Islamabad · Nationwide Delivery.
        </div>
      </footer>

      {/* Floating WhatsApp Concierge Pill */}
      <a
        href={buildWhatsAppUrl(
          "Salam Paragon Falcon! I'd like help choosing my size or placing an order."
        )}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 border border-[#111111]/15 bg-[#111111] px-4 py-2.5 text-xs font-medium tracking-[0.06em] text-white shadow-xl transition-transform hover:-translate-y-0.5"
      >
        <span className="h-2 w-2 rounded-full bg-[#34D399]" />
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Concierge</span>
      </a>

      {/* Slide-Over Cart Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-[1px]" onClick={closeCart} />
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

            <div className="border-b border-[#E5E2DA] bg-[#F3F2EE] px-6 py-3">
              <p className="text-[11px] text-[#111111]">
                {freeShippingRemaining === 0 ? (
                  <span className="font-medium text-[#0F5132]">
                    ✓ Unlocked Free Nationwide Delivery
                  </span>
                ) : (
                  <>
                    Add <span className="font-mono font-semibold">{formatPKR(freeShippingRemaining)}</span> more for free nationwide delivery
                  </>
                )}
              </p>
              <div className="mt-2 h-1 w-full bg-[#E0DDD5]">
                <div
                  className="h-full bg-[#111111] transition-all duration-500"
                  style={{ width: `${freeShippingPct}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-8 w-8 text-[#B5B2A8]" />
                  <p className="mt-4 font-serif text-2xl text-[#111111]">Your bag is empty</p>
                  <p className="mt-1 text-xs text-[#5C5B56]">
                    Explore Drop 01 wool trenches, tailored blazers, linen camp shirts, 450gsm hoodies, and Italian-style loafers.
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
                              {item.color} · Size {item.size}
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
                  Student codes (15%), COD, JazzCash &amp; EasyPaisa available at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="mt-4 flex w-full items-center justify-center gap-2 bg-[#111111] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90"
                >
                  Checkout Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <a
                  href={buildWhatsAppUrl(
                    `Salam Paragon Falcon! I'd like to order:\n${items
                      .map((i) => `- ${i.name} (${i.color}, Size ${i.size}) x${i.qty} = ${formatPKR(i.pricePkr * i.qty)}`)
                      .join("\n")}\nTotal: ${formatPKR(subtotal)}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-2 border border-[#111111] py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111] transition-colors hover:bg-[#F3F2EE]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#0F5132]" />
                  Order Quickly via WhatsApp
                </a>
              </div>
            )}
          </aside>
        </div>
      )}

      <StudentPassModal
        open={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
      />
    </div>
  );
}
