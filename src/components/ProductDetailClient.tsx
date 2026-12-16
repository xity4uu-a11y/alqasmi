"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  MessageCircle,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import {
  PAKISTAN_CITIES,
  SIZE_CHARTS,
  formatPKR,
  getCityInfo,
} from "@/lib/constants";
import type { PublicProduct } from "@/lib/sanitize";
import type { Review } from "@/lib/types";
import { useCart } from "./CartContext";
import { openPrivateConcierge } from "./PrivateConciergeChat";

interface ProductDetailClientProps {
  product: PublicProduct;
  initialReviews: Review[];
}

export function ProductDetailClient({
  product,
  initialReviews,
}: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Default"
  );
  const firstAvailableSize =
    product.sizes.find((s) => (product.stock[s] ?? 0) > 0) || product.sizes[0];
  const [selectedSize, setSelectedSize] = useState(firstAvailableSize);
  const [selectedCity, setSelectedCity] = useState("Karachi");
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<"in" | "cm">("in");
  const [openSection, setOpenSection] = useState<"spec" | "craft" | "exchange">("spec");
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [reviewName, setReviewName] = useState("");
  const [reviewCity, setReviewCity] = useState("Karachi");
  const [reviewSize, setReviewSize] = useState(firstAvailableSize);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewMsg, setReviewMsg] = useState("");

  const stockForSize = product.stock[selectedSize] ?? 0;
  const cityDelivery = getCityInfo(selectedCity);

  const chartKey =
    product.item_type === "Cargo Pants" || product.item_type === "Trousers"
      ? "bottoms"
      : product.item_type === "Accessories" || product.item_type === "Cap" || product.item_type === "Cashmere Cap"
      ? "accessories"
      : "tops";
  const sizeChart = SIZE_CHARTS[chartKey];
  const chartRows = sizeUnit === "in" ? sizeChart.rowsInches : sizeChart.rowsCm;

  // Find matching row for currently selected size so user sees instant measurements inline
  const selectedRowIn = sizeChart.rowsInches.find((r) =>
    r[0].toUpperCase().startsWith(selectedSize.toUpperCase())
  );
  const selectedRowCm = sizeChart.rowsCm.find((r) =>
    r[0].toUpperCase().startsWith(selectedSize.toUpperCase())
  );

  const handleAddToBag = () => {
    if (stockForSize <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] || "/images/prod-graphic-tee.jpg",
      pricePkr: product.price_pkr,
      size: selectedSize,
      color: selectedColor,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewBusy(true);
    setReviewMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          customer_name: reviewName,
          city: reviewCity,
          rating: reviewRating,
          verified_size: reviewSize,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewMsg(data.error || "Could not submit review.");
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setReviewName("");
        setReviewComment("");
        setReviewMsg("Thank you! Your verified review has been published.");
      }
    } catch {
      setReviewMsg("Network error submitting review.");
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#5C5B56]">
        <Link href="/" className="hover:text-[#111111]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#111111]">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:text-[#111111]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#111111]">{product.name}</span>
      </nav>

      {/* Main 2-Column Product Layout */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left: Editorial Imagery + Fabric/Fit Highlights */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3F2EE]">
            <img
              src={product.images[0] || "/images/prod-graphic-tee.jpg"}
              alt={product.name}
              className="h-full w-full object-cover object-top"
            />
            {product.badge && (
              <span className="absolute left-4 top-4 bg-[#FAFAF8]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#111111]">
                {product.badge}
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 border border-[#E5E2DA] bg-white p-4 text-center text-[11px]">
            <div>
              <p className="font-mono font-semibold text-[#111111]">In Stock Locally</p>
              <p className="mt-0.5 uppercase tracking-[0.12em] text-[#5C5B56]">Karachi Hub</p>
            </div>
            <div className="border-x border-[#E5E2DA]">
              <p className="font-mono font-semibold text-[#0F5132]">2–4 Days COD</p>
              <p className="mt-0.5 uppercase tracking-[0.12em] text-[#5C5B56]">PostEx &amp; TCS</p>
            </div>
            <div>
              <p className="font-mono font-semibold text-[#111111]">14 Days</p>
              <p className="mt-0.5 uppercase tracking-[0.12em] text-[#5C5B56]">Easy Exchange</p>
            </div>
          </div>
        </div>

        {/* Right: Purchase Controls + Model Fit + Trust Signals */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#5C5B56]">
            <span>{product.sku} · {product.item_type}</span>
            {reviews.length > 0 ? (
              <span className="inline-flex items-center gap-1 font-mono text-[#111111]">
                <Star className="h-3.5 w-3.5 fill-[#111111] text-[#111111]" />
                {product.rating.toFixed(1)} ({reviews.length})
              </span>
            ) : (
              <span className="font-mono text-[10px] text-[#0F5132]">
                Drop 01 · GSM Verified
              </span>
            )}
          </div>

          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111111]">
            {product.name}
          </h1>

          {/* Everyday Pricing */}
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#111111]">
              {formatPKR(product.price_pkr)}
            </span>
            <span className="border border-[#0F5132]/30 bg-[#0F5132]/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#0F5132]">
              In Stock · Same-Day Dispatch
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#5C5B56]">
            Free nationwide delivery above Rs 5,000 · Cash on Delivery, JazzCash, EasyPaisa &amp; Bank IBFT.
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#3E3D39]">{product.description}</p>

          {/* Model Height & Sizing Reference Strip (Trust Fix #5) */}
          <div className="mt-5 flex items-center gap-2.5 border border-[#E5E2DA] bg-[#F3F2EE] px-3.5 py-2.5 text-xs text-[#111111]">
            <UserCheck className="h-4 w-4 shrink-0 text-[#0F5132]" />
            <span>
              <strong className="font-semibold">Fit Reference:</strong> {product.model_info}
            </span>
          </div>

          {/* Color Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.16em] text-[#5C5B56]">Color</span>
              <span className="font-medium text-[#111111]">{selectedColor}</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${
                    selectedColor === c.name
                      ? "border-[#111111] bg-white font-medium text-[#111111]"
                      : "border-[#E5E2DA] bg-[#FAFAF8] text-[#5C5B56] hover:border-[#111111]"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector + Dual Inches/CM Size Guide Modal Trigger */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.16em] text-[#5C5B56]">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => setSizeModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F5132] underline underline-offset-4 hover:opacity-75"
              >
                <Ruler className="h-3.5 w-3.5" />
                Size Chart (Inches &amp; CM)
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {product.sizes.map((size) => {
                const qty = product.stock[size] ?? 0;
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={qty <= 0}
                    onClick={() => setSelectedSize(size)}
                    className={`border py-3 font-mono text-xs font-medium transition-colors ${
                      active
                        ? "border-[#111111] bg-[#111111] text-white"
                        : qty > 0
                        ? "border-[#D8D4CA] bg-white text-[#111111] hover:border-[#111111]"
                        : "cursor-not-allowed border-[#E5E2DA] bg-[#F3F2EE] text-[#B3B0A8] line-through"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {/* Live Inline Measurement Preview for Selected Size */}
            {selectedRowIn && selectedRowCm && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border border-[#E5E2DA] bg-white px-3 py-2 text-[11px] text-[#5C5B56]">
                <span>
                  <strong className="text-[#111111]">{selectedSize} Specs:</strong>{" "}
                  {sizeChart.columns[1]} {selectedRowIn[1]} ({selectedRowCm[1]}) ·{" "}
                  {sizeChart.columns[2]} {selectedRowIn[2]} ({selectedRowCm[2]})
                </span>
                <button
                  type="button"
                  onClick={() => setSizeModalOpen(true)}
                  className="font-medium text-[#111111] underline"
                >
                  Full chart
                </button>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={stockForSize <= 0}
              onClick={handleAddToBag}
              className="flex w-full items-center justify-center gap-2 bg-[#111111] py-4 text-xs font-semibold uppercase tracking-[0.22em] text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Shopping Bag
                </>
              ) : (
                <>Add to Bag — {formatPKR(product.price_pkr)}</>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                openPrivateConcierge(
                  `Fit & reservation advice for ${product.name} (${selectedColor}, Size ${selectedSize}, ${selectedCity})`
                )
              }
              className="flex w-full items-center justify-center gap-2 border border-[#111111] bg-white py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-[#0F5132]" />
              Ask About Sizing on WhatsApp
            </button>
          </div>

          {/* Pakistan Buyer Trust Guarantee Box (COD + Exchange + WhatsApp) */}
          <div className="mt-5 grid grid-cols-3 gap-2 border border-[#E5E2DA] bg-white p-3.5 text-center text-[10px]">
            <div className="flex flex-col items-center gap-1">
              <Wallet className="h-4 w-4 text-[#0F5132]" />
              <span className="font-semibold uppercase tracking-[0.08em] text-[#111111]">
                Cash on Delivery
              </span>
              <span className="text-[#5C5B56]">+ JazzCash / EasyPaisa</span>
            </div>
            <div className="flex flex-col items-center gap-1 border-x border-[#E5E2DA] px-1">
              <RefreshCw className="h-4 w-4 text-[#0F5132]" />
              <span className="font-semibold uppercase tracking-[0.08em] text-[#111111]">
                14-Day Exchange
              </span>
              <span className="text-[#5C5B56]">Fast size swaps</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-[#0F5132]" />
              <span className="font-semibold uppercase tracking-[0.08em] text-[#111111]">
                Fabric Guarantee
              </span>
              <span className="text-[#5C5B56]">Exact GSM verified</span>
            </div>
          </div>

          {/* Pakistan City Delivery Estimator */}
          <div className="mt-4 border border-[#E5E2DA] bg-[#F3F2EE] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
                <Truck className="h-4 w-4 text-[#0F5132]" />
                <span>Pakistan Delivery Estimator</span>
              </div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="border border-[#D8D4CA] bg-white px-2.5 py-1 text-xs font-medium text-[#111111] outline-none"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-[#5C5B56]">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#8E8C84]">
                  Tracked Courier
                </span>
                <span className="font-medium text-[#111111]">{cityDelivery.courier}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#8E8C84]">
                  Estimated Arrival
                </span>
                <span className="font-medium text-[#0F5132]">{product.delivery_window}</span>
              </div>
            </div>
          </div>

          {/* Details Accordions */}
          <div className="mt-6 divide-y divide-[#E5E2DA] border-y border-[#E5E2DA]">
            {[
              {
                key: "spec" as const,
                title: "Fabric Weight, Fit & Wash Care",
                body: `${product.fabric_spec}. ${product.fit_notes} Care: Machine wash cold inside-out with mild detergent, do not bleach or tumble dry, dry flat in shade.`,
              },
              {
                key: "craft" as const,
                title: "Paragon Falcon Finishing & Quality Check",
                body: "Finished with our matte-black woven Paragon Falcon neck/waist label and hangtag. Every piece is inspected for exact size measurements and seam quality before packing in a reusable frosted zip bag.",
              },
              {
                key: "exchange" as const,
                title: "2-4 Day Pakistan COD & 14-Day Size Exchange",
                body: "Ships via PostEx, Trax, and TCS across Pakistan in 1-4 working days (Free above Rs 5,000; Rs 250 flat below). Pay via Cash on Delivery, JazzCash, EasyPaisa, or Bank IBFT. Wrong size? Message WhatsApp +92 321 1754734 within 14 days for a quick exchange.",
              },
            ].map((acc) => {
              const open = openSection === acc.key;
              return (
                <div key={acc.key}>
                  <button
                    type="button"
                    onClick={() => setOpenSection(acc.key)}
                    className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]"
                  >
                    <span>{acc.title}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && (
                    <p className="pb-4 text-xs leading-relaxed text-[#5C5B56]">{acc.body}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Verified Customer Reviews */}
      <section className="mt-20 border-t border-[#E5E2DA] pt-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
              Community Feedback
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#111111]">
              Verified Reviews ({reviews.length})
            </h2>

            <div className="mt-6 space-y-5">
              {reviews.length === 0 ? (
                <div className="border border-[#E5E2DA] bg-white p-6">
                  <p className="text-sm font-medium text-[#111111]">
                    Drop 01 Launch Piece — Verified Buyer Reviews Open
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C5B56]">
                    We only publish genuine feedback from customers who have worn {product.name}. Ordered from Drop 01? Share your fit and fabric review using the form on the right.
                  </p>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="border border-[#E5E2DA] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-[#111111]">
                          {rev.customer_name}
                        </span>
                        <span className="ml-2 text-[11px] text-[#5C5B56]">
                          · {rev.city} · Size {rev.verified_size}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < rev.rating
                                ? "fill-[#111111] text-[#111111]"
                                : "text-[#D8D4CA]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#3E3D39]">
                      {rev.comment}
                    </p>
                    <div className="mt-3 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#0F5132]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Verified Pakistan Buyer</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Write a Review Form */}
          <div className="lg:col-span-5">
            <div className="border border-[#E5E2DA] bg-[#F3F2EE] p-6">
              <h3 className="font-serif text-2xl font-medium text-[#111111]">
                Leave a Review
              </h3>
              <p className="mt-1 text-xs text-[#5C5B56]">
                Help other shoppers across Pakistan choose the right size and fit.
              </p>

              <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.15em] text-[#5C5B56]">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      placeholder="e.g. Ayesha Noor"
                      className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.15em] text-[#5C5B56]">
                      City
                    </label>
                    <select
                      value={reviewCity}
                      onChange={(e) => setReviewCity(e.target.value)}
                      className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none focus:border-[#111111]"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.15em] text-[#5C5B56]">
                      Size Purchased
                    </label>
                    <select
                      value={reviewSize}
                      onChange={(e) => setReviewSize(e.target.value)}
                      className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none focus:border-[#111111]"
                    >
                      {product.sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.15em] text-[#5C5B56]">
                      Rating
                    </label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none focus:border-[#111111]"
                    >
                      <option value={5}>5 Stars — Exceptional</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Solid</option>
                      <option value={2}>2 Stars — Needs Work</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.15em] text-[#5C5B56]">
                    Your Fit &amp; Fabric Review
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={8}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="How did the GSM weight, fit, and delivery experience feel?"
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none focus:border-[#111111]"
                  />
                </div>

                {reviewMsg && (
                  <p className="text-xs font-medium text-[#0F5132]">{reviewMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={reviewBusy}
                  className="w-full bg-[#111111] py-3 text-xs font-medium uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {reviewBusy ? "Publishing..." : "Submit Verified Review"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Inches / CM Interactive Size Chart Modal */}
      {sizeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-2xl border border-[#E5E2DA] bg-[#FAFAF8] p-7 shadow-2xl">
            <button
              type="button"
              onClick={() => setSizeModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-[#5C5B56] hover:text-[#111111]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#0F5132]">
                  Paragon Falcon Size Guide
                </p>
                <h3 className="mt-1 font-serif text-3xl font-medium text-[#111111]">
                  {product.item_type} Measurements
                </h3>
              </div>

              <div className="inline-flex border border-[#D8D4CA] bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setSizeUnit("in")}
                  className={`px-3 py-1 font-mono text-[11px] font-semibold ${
                    sizeUnit === "in" ? "bg-[#111111] text-white" : "text-[#5C5B56]"
                  }`}
                >
                  INCHES
                </button>
                <button
                  type="button"
                  onClick={() => setSizeUnit("cm")}
                  className={`px-3 py-1 font-mono text-[11px] font-semibold ${
                    sizeUnit === "cm" ? "bg-[#111111] text-white" : "text-[#5C5B56]"
                  }`}
                >
                  CM
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 bg-[#F3F2EE] px-3.5 py-2 text-xs text-[#111111]">
              <UserCheck className="h-4 w-4 text-[#0F5132]" />
              <span>{product.model_info}</span>
            </div>

            <div className="mt-4 overflow-x-auto border border-[#E5E2DA] bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E2DA] bg-[#F3F2EE]">
                    {sizeChart.columns.map((col) => (
                      <th
                        key={col}
                        className="px-4 py-3 font-semibold uppercase tracking-[0.12em] text-[#111111]"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DA] font-mono">
                  {chartRows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, idx) => (
                        <td
                          key={idx}
                          className={`px-4 py-3 ${
                            idx === 0 ? "font-semibold text-[#111111]" : "text-[#5C5B56]"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#5C5B56]">{sizeChart.fitTip}</p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DA] pt-4 text-xs">
              <span className="text-[#5C5B56]">Still unsure between two sizes?</span>
              <button
                type="button"
                onClick={() => {
                  setSizeModalOpen(false);
                  openPrivateConcierge(
                    `Help me pick the right size for ${product.name} — my height & weight:`
                  );
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#111111] underline underline-offset-4"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#9A7B4F]" />
                Ask Private Fit Concierge →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
