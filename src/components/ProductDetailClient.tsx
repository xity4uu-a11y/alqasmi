"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Factory,
  MessageCircle,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  X,
} from "lucide-react";
import {
  BRAND,
  PAKISTAN_CITIES,
  SIZE_CHARTS,
  buildWhatsAppUrl,
  calcSavingsPct,
  formatPKR,
  getCityInfo,
} from "@/lib/constants";
import type { Product, Review } from "@/lib/types";
import { useCart } from "./CartContext";

interface ProductDetailClientProps {
  product: Product;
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
  const [openSection, setOpenSection] = useState<"spec" | "sourcing" | "exchange">("spec");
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

  const savingsPct = calcSavingsPct(product.price_pkr, product.lama_benchmark_pkr);
  const savingsPkr = Math.max(0, product.lama_benchmark_pkr - product.price_pkr);
  const stockForSize = product.stock[selectedSize] ?? 0;
  const cityDelivery = getCityInfo(selectedCity);

  const chartKey =
    product.item_type === "Cargo Pants" || product.item_type === "Trousers"
      ? "bottoms"
      : product.item_type === "Footwear"
      ? "footwear"
      : product.item_type === "Bag"
      ? "bags"
      : product.item_type === "Cap"
      ? "accessories"
      : "tops";
  const sizeChart = SIZE_CHARTS[chartKey];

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
        {/* Left: Editorial Imagery */}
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
              <p className="font-mono font-semibold text-[#111111]">{product.origin_city.split(",")[0]}</p>
              <p className="mt-0.5 uppercase tracking-[0.12em] text-[#5C5B56]">Direct Mill</p>
            </div>
            <div className="border-x border-[#E5E2DA]">
              <p className="font-mono font-semibold text-[#0F5132]">Save {formatPKR(savingsPkr)}</p>
              <p className="mt-0.5 uppercase tracking-[0.12em] text-[#5C5B56]">vs Mall Price</p>
            </div>
            <div>
              <p className="font-mono font-semibold text-[#111111]">14 Days</p>
              <p className="mt-0.5 uppercase tracking-[0.12em] text-[#5C5B56]">Easy Exchange</p>
            </div>
          </div>
        </div>

        {/* Right: Purchase Controls */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#5C5B56]">
            <span>{product.sku} · {product.item_type}</span>
            <span className="inline-flex items-center gap-1 font-mono text-[#111111]">
              <Star className="h-3.5 w-3.5 fill-[#111111] text-[#111111]" />
              {product.rating.toFixed(1)} ({reviews.length})
            </span>
          </div>

          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111111]">
            {product.name}
          </h1>

          {/* Price + Lama Benchmark Transparency */}
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#111111]">
              {formatPKR(product.price_pkr)}
            </span>
            {savingsPct > 0 && (
              <>
                <span className="font-mono text-sm text-[#8E8C84] line-through tabular-nums">
                  {formatPKR(product.lama_benchmark_pkr)}
                </span>
                <span className="bg-[#0F5132]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5132]">
                  {savingsPct}% under mall high-street
                </span>
              </>
            )}
          </div>
          <p className="mt-1.5 text-xs text-[#5C5B56]">
            Tax included. Free nationwide delivery on orders above {formatPKR(BRAND.freeShippingThreshold)}.
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#3E3D39]">{product.description}</p>

          {/* Color Selector */}
          <div className="mt-7">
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

          {/* Size Selector + Size Guide Modal Trigger */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.16em] text-[#5C5B56]">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => setSizeModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111] underline underline-offset-4 hover:opacity-70"
              >
                <Ruler className="h-3.5 w-3.5" />
                Size Chart &amp; Fit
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

            <p className="mt-2 text-[11px] text-[#0F5132]">
              {stockForSize > 0
                ? stockForSize <= 6
                  ? `Only ${stockForSize} pieces left in size ${selectedSize} — ready for immediate Karachi hub dispatch`
                  : `In stock (${stockForSize} pcs available in size ${selectedSize})`
                : "Currently sold out in this size"}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="mt-7 space-y-3">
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

            <a
              href={buildWhatsAppUrl(
                `Salam ALQASMI! I want to order:\nProduct: ${product.name} (${product.sku})\nColor: ${selectedColor}\nSize: ${selectedSize}\nPrice: ${formatPKR(product.price_pkr)}\nCity: ${selectedCity}`
              )}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 border border-[#111111] bg-white py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#111111] transition-colors hover:bg-[#F3F2EE]"
            >
              <MessageCircle className="h-4 w-4 text-[#0F5132]" />
              Order Instantly on WhatsApp
            </a>
          </div>

          {/* Pakistan City Delivery Estimator */}
          <div className="mt-7 border border-[#E5E2DA] bg-[#F3F2EE] p-4">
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
                  Direct Import Courier
                </span>
                <span className="font-medium text-[#111111]">{cityDelivery.courier}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#8E8C84]">
                  Direct Delivery Window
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
                title: "Fabric & Fit Specification",
                body: `${product.fabric_spec}. ${product.fit_notes}`,
              },
              {
                key: "sourcing" as const,
                title: "Direct Factory Origin & Transparency",
                body: `Milled in ${product.origin_city} with our vetted partner (${product.supplier_name}). By importing direct to Karachi without retail mall intermediaries, we price this piece ${savingsPct}% below comparable Pakistani high-street labels.`,
              },
              {
                key: "exchange" as const,
                title: "14-Day Hassle-Free Exchange & Payments",
                body: "Pay via Cash on Delivery (COD), JazzCash, EasyPaisa, or Meezan Bank IBFT. Need a different size? Message us on WhatsApp within 14 days for a quick doorstep exchange.",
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
                <p className="text-sm text-[#5C5B56]">
                  Be the first to review {product.name}.
                </p>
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
                Help other shoppers across Pakistan pick the right fit.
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
                    placeholder="How did the GSM weight, fit, and delivery speed feel?"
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

      {/* Size Chart Modal */}
      {sizeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-xl border border-[#E5E2DA] bg-[#FAFAF8] p-7 shadow-2xl">
            <button
              type="button"
              onClick={() => setSizeModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-[#5C5B56] hover:text-[#111111]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5B56]">
              <Factory className="h-4 w-4" />
              <span>ALQASMI Measurement Matrix ({sizeChart.unit})</span>
            </div>
            <h3 className="mt-2 font-serif text-3xl font-medium text-[#111111]">
              {product.item_type} Size Guide
            </h3>

            <div className="mt-5 overflow-x-auto border border-[#E5E2DA] bg-white">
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
                  {sizeChart.rows.map((row) => (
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
          </div>
        </div>
      )}
    </div>
  );
}
