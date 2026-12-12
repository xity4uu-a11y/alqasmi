"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
  Wallet,
} from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { useCart } from "@/components/CartContext";
import { trackMetaEvent } from "@/components/MetaPixel";
import {
  BRAND,
  PAKISTAN_CITIES,
  formatPKR,
  getCityInfo,
} from "@/lib/constants";
import type { PaymentMethod } from "@/lib/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, promoCode, setPromoCode, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Karachi");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [paymentReference, setPaymentReference] = useState("");

  // Promo state
  const [codeInput, setCodeInput] = useState(promoCode || "");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discountPkr, setDiscountPkr] = useState(0);
  const [promoFeedback, setPromoFeedback] = useState("");
  const [promoError, setPromoError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const cityInfo = getCityInfo(city);

  const validateCode = async (codeToCheck: string, method = paymentMethod) => {
    setPromoError("");
    setPromoFeedback("");
    if (!codeToCheck.trim()) return;
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: codeToCheck.trim(),
          subtotal,
          paymentMethod: method,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCode(null);
        setDiscountPkr(0);
        setPromoError(data.error || "Invalid promo code.");
      } else {
        setAppliedCode(data.code);
        setDiscountPkr(data.discountPkr);
        setPromoCode(data.code);
        setPromoFeedback(`${data.code} applied — ${data.description}`);
      }
    } catch {
      setPromoError("Could not verify code.");
    }
  };

  useEffect(() => {
    if (promoCode && subtotal > 0 && !appliedCode) {
      setCodeInput(promoCode);
      void validateCode(promoCode, paymentMethod);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoCode, subtotal]);

  const afterDiscount = Math.max(0, subtotal - discountPkr);
  const shippingPkr =
    afterDiscount >= BRAND.freeShippingThreshold ? 0 : BRAND.standardShippingPkr;
  const totalPkr = afterDiscount + shippingPkr;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (items.length === 0) {
      setSubmitError("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          city,
          address,
          paymentMethod,
          paymentReference: paymentMethod === "cod" ? null : paymentReference,
          discountCode: appliedCode,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            qty: i.qty,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Could not complete order.");
        setSubmitting(false);
        return;
      }

      trackMetaEvent("Purchase", {
        value: data.order.total_pkr,
        currency: "PKR",
        content_type: "product",
      });
      clearCart();
      router.push(`/order/${encodeURIComponent(data.order.order_number)}`);
    } catch {
      setSubmitError("Network error placing order. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <StoreShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#5C5B56] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Catalog
        </Link>

        <div className="mt-4 border-b border-[#E5E2DA] pb-6">
          <h1 className="font-serif text-4xl font-medium tracking-tight text-[#111111]">
            Secure Pakistan Checkout
          </h1>
          <p className="mt-1.5 text-xs text-[#5C5B56]">
            Cash on Delivery · JazzCash · EasyPaisa · Direct Bank Transfer (IBFT)
          </p>
        </div>

        {items.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-serif text-3xl text-[#111111]">Your shopping bag is empty</p>
            <p className="mt-2 text-xs text-[#5C5B56]">
              Add a Drop 01 tee, 420gsm hoodie, or cargo trouser to proceed.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-[#111111] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-white"
            >
              Shop Drop 01
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12"
          >
            {/* Left: Shipping & Payment Form */}
            <div className="space-y-10 lg:col-span-7">
              {/* 1. Contact & Delivery Details */}
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#111111]">
                  1. Delivery Details (All Pakistan)
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5B56]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Hamza Tariq"
                      className="w-full border border-[#D8D4CA] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5B56]">
                      WhatsApp / Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full border border-[#D8D4CA] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5B56]">
                      Email (Optional — for receipt)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-[#D8D4CA] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5B56]">
                      City *
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full border border-[#D8D4CA] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#111111]"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.etaDays})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5B56]">
                    Complete Street Address (House / Flat / Sector / Phase) *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House 42-B, Street 9, DHA Phase 6 / Sector F-7 / Gulberg III"
                    className="w-full border border-[#D8D4CA] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#111111]"
                  />
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C5B56]">
                    Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Call before arrival / Leave with guard"
                    className="w-full border border-[#D8D4CA] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#111111]"
                  />
                </div>

                {/* Auto-assigned courier strip */}
                <div className="mt-4 flex items-center justify-between border border-[#E5E2DA] bg-[#F3F2EE] px-4 py-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-[#0F5132]" />
                    <span>
                      Assigned Courier: <strong className="text-[#111111]">{cityInfo.courier}</strong>
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[#0F5132]">{cityInfo.etaDays}</span>
                </div>
              </section>

              {/* 2. Pakistani Payment Methods */}
              <section className="border-t border-[#E5E2DA] pt-8">
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#111111]">
                  2. Payment Method
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      id: "cod" as const,
                      label: "Cash on Delivery (COD)",
                      sub: "Pay cash to rider at your doorstep",
                      icon: Wallet,
                    },
                    {
                      id: "jazzcash" as const,
                      label: "JazzCash Mobile Wallet",
                      sub: "Instant verification · Use PREPAID200",
                      icon: Smartphone,
                    },
                    {
                      id: "easypaisa" as const,
                      label: "EasyPaisa Transfer",
                      sub: "Priority dispatch · Use PREPAID200",
                      icon: Smartphone,
                    },
                    {
                      id: "bank_transfer" as const,
                      label: "Bank Transfer (IBFT)",
                      sub: "Meezan Bank · Use PREPAID200",
                      icon: Building2,
                    },
                  ].map((pm) => {
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`flex items-start gap-3 border p-4 text-left transition-colors ${
                          active
                            ? "border-[#111111] bg-white ring-1 ring-[#111111]"
                            : "border-[#E5E2DA] bg-[#FAFAF8] hover:border-[#111111]"
                        }`}
                      >
                        <pm.icon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            active ? "text-[#0F5132]" : "text-[#5C5B56]"
                          }`}
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#111111]">{pm.label}</p>
                          <p className="mt-0.5 text-[11px] text-[#5C5B56]">{pm.sub}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Payment Instructions */}
                {paymentMethod !== "cod" && (
                  <div className="mt-4 border border-[#0F5132]/30 bg-[#0F5132]/5 p-5">
                    {paymentMethod === "jazzcash" && (
                      <div className="text-xs leading-relaxed text-[#111111]">
                        <p className="font-semibold uppercase tracking-[0.14em] text-[#0F5132]">
                          JazzCash Transfer Details
                        </p>
                        <p className="mt-2">
                          Account Title: <strong>{BRAND.payments.jazzcash.title}</strong>
                        </p>
                        <p>
                          JazzCash Number: <strong className="font-mono">{BRAND.payments.jazzcash.number}</strong> · Till ID:{" "}
                          <strong className="font-mono">{BRAND.payments.jazzcash.tillId}</strong>
                        </p>
                      </div>
                    )}
                    {paymentMethod === "easypaisa" && (
                      <div className="text-xs leading-relaxed text-[#111111]">
                        <p className="font-semibold uppercase tracking-[0.14em] text-[#0F5132]">
                          EasyPaisa Transfer Details
                        </p>
                        <p className="mt-2">
                          Account Title: <strong>{BRAND.payments.easypaisa.title}</strong>
                        </p>
                        <p>
                          EasyPaisa Number: <strong className="font-mono">{BRAND.payments.easypaisa.number}</strong>
                        </p>
                      </div>
                    )}
                    {paymentMethod === "bank_transfer" && (
                      <div className="text-xs leading-relaxed text-[#111111]">
                        <p className="font-semibold uppercase tracking-[0.14em] text-[#0F5132]">
                          Meezan Bank IBFT Transfer
                        </p>
                        <p className="mt-2">
                          Bank: <strong>{BRAND.payments.bank.bankName}</strong> ({BRAND.payments.bank.branch})
                        </p>
                        <p>
                          Title: <strong>{BRAND.payments.bank.accountTitle}</strong>
                        </p>
                        <p>
                          Account: <strong className="font-mono">{BRAND.payments.bank.accountNumber}</strong>
                        </p>
                        <p>
                          IBAN: <strong className="font-mono">{BRAND.payments.bank.iban}</strong>
                        </p>
                      </div>
                    )}

                    <div className="mt-4">
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111]">
                        Enter Transaction ID (TID / Reference Number) *
                      </label>
                      <input
                        type="text"
                        required
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="e.g. JC-88412093 or IBFT Reference"
                        className="w-full border border-[#0F5132]/40 bg-white px-3.5 py-2.5 font-mono text-xs outline-none focus:border-[#111111]"
                      />
                    </div>
                  </div>
                )}
              </section>

              {submitError && (
                <div className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 bg-[#111111] py-4 text-xs font-semibold uppercase tracking-[0.22em] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" />
                {submitting
                  ? "Confirming Order..."
                  : `Place Order · ${formatPKR(totalPkr)}`}
              </button>
            </div>

            {/* Right: Sticky Order Summary */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 border border-[#E5E2DA] bg-white p-6">
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#111111]">
                  Order Summary ({items.reduce((a, b) => a + b.qty, 0)} items)
                </h2>

                <ul className="mt-5 divide-y divide-[#E5E2DA]">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.size}-${item.color}`}
                      className="flex gap-3.5 py-3.5 first:pt-0"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-18 w-14 shrink-0 bg-[#F3F2EE] object-cover object-top"
                      />
                      <div className="flex flex-1 items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium text-[#111111]">{item.name}</p>
                          <p className="mt-0.5 text-[11px] text-[#5C5B56]">
                            {item.color} · Size {item.size} × {item.qty}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-medium tabular-nums">
                          {formatPKR(item.pricePkr * item.qty)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Promo Code Box */}
                <div className="mt-5 border-t border-[#E5E2DA] pt-5">
                  <label className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5B56]">
                    <Tag className="h-3.5 w-3.5" />
                    Promo / Student Pass Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                      placeholder="ALQASMI10 or STUDENT15"
                      className="flex-1 border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs uppercase outline-none focus:border-[#111111]"
                    />
                    <button
                      type="button"
                      onClick={() => validateCode(codeInput)}
                      className="bg-[#111111] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white hover:opacity-90"
                    >
                      Apply
                    </button>
                  </div>

                  {/* Quick Clickable Demo Codes */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {["ALQASMI10", "STUDENT15", "WINTER15", "PREPAID200"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setCodeInput(c);
                          void validateCode(c);
                        }}
                        className="border border-[#E5E2DA] bg-[#F3F2EE] px-2 py-0.5 font-mono text-[10px] text-[#5C5B56] hover:border-[#111111] hover:text-[#111111]"
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  {promoFeedback && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-[#0F5132]">
                      <Check className="h-3.5 w-3.5" />
                      {promoFeedback}
                    </p>
                  )}
                  {promoError && (
                    <p className="mt-2 text-[11px] text-red-700">{promoError}</p>
                  )}
                </div>

                {/* Totals */}
                <div className="mt-5 space-y-2.5 border-t border-[#E5E2DA] pt-5 text-xs">
                  <div className="flex justify-between text-[#5C5B56]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#111111]">
                      {formatPKR(subtotal)}
                    </span>
                  </div>
                  {discountPkr > 0 && (
                    <div className="flex justify-between text-[#0F5132]">
                      <span>Discount ({appliedCode})</span>
                      <span className="font-mono font-medium tabular-nums">
                        −{formatPKR(discountPkr)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C5B56]">
                    <span>Delivery ({city})</span>
                    <span className="font-mono tabular-nums text-[#111111]">
                      {shippingPkr === 0 ? "FREE" : formatPKR(shippingPkr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5E2DA] pt-3 text-base font-semibold text-[#111111]">
                    <span>Total Payable</span>
                    <span className="font-mono tabular-nums">{formatPKR(totalPkr)}</span>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-[#E5E2DA] pt-4 text-[11px] text-[#5C5B56]">
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0F5132]" />
                    14-day hassle-free size exchange across Pakistan
                  </p>
                  <p className="flex items-center gap-2">
                    <MessageCircle className="h-3.5 w-3.5 text-[#0F5132]" />
                    Instant WhatsApp confirmation &amp; tracking updates
                  </p>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </StoreShell>
  );
}
