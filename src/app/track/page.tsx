"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MessageCircle, Package, Search, Truck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { buildWhatsAppUrl, formatPKR } from "@/lib/constants";
import type { Order, OrderStatus } from "@/lib/types";

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "ordered_china", label: "Ordered in China" },
  { key: "shipped_china", label: "Shipped from China" },
  { key: "dispatched", label: "In Pakistan Courier" },
  { key: "delivered", label: "Delivered" },
];

function TrackContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runLookup = async (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    setLoading(true);
    setError("");
    setOrders([]);
    try {
      const param = clean.toUpperCase().startsWith("PF") || clean.toUpperCase().startsWith("ALQ")
        ? `orderNumber=${encodeURIComponent(clean)}`
        : `phone=${encodeURIComponent(clean)}`;
      const res = await fetch(`/api/orders?${param}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found.");
      } else {
        setOrders(data.orders || []);
      }
    } catch {
      setError("Could not look up tracking right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get("q");
    if (initial) {
      setQuery(initial);
      void runLookup(initial);
    }
  }, [searchParams]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#5C5B56]">
        TCS · PostEx · CallCourier Live Dispatch
      </p>
      <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-[#111111] sm:text-5xl">
        Track Your Paragon Falcon Order
      </h1>
      <p className="mt-2 text-sm text-[#5C5B56]">
        Enter your Order Number (e.g. <span className="font-mono text-[#111111]">PF-2026-1002</span>) or the Pakistani mobile number used at checkout.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runLookup(query);
        }}
        className="mt-7 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8C84]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="PF-2026-1002 or 0300-4192831"
            className="w-full border border-[#D8D4CA] bg-white py-3.5 pl-10 pr-4 font-mono text-sm text-[#111111] outline-none focus:border-[#111111]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#111111] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Locating..." : "Track Order"}
        </button>
      </form>

      {/* Live Demo Sample Orders */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-[#5C5B56]">
        <span>Try live orders:</span>
        {["PF-2026-1001", "PF-2026-1002", "PF-2026-1003", "PF-2026-1005"].map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setQuery(sample);
              void runLookup(sample);
            }}
            className="border border-[#E5E2DA] bg-white px-2.5 py-1 font-mono text-[11px] text-[#111111] hover:border-[#111111]"
          >
            {sample}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-8 border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {/* Results */}
      <div className="mt-10 space-y-6">
        {orders.map((order) => {
          const currentIdx = STEPS.findIndex((s) => s.key === order.status);
          return (
            <div key={order.id} className="border border-[#E5E2DA] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E2DA] pb-5">
                <div>
                  <p className="font-mono text-lg font-semibold text-[#111111]">
                    {order.order_number}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C5B56]">
                    {order.customer_name} · {order.city} · Placed {order.created_at.slice(0, 10)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block bg-[#111111] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                    {order.status}
                  </span>
                  <p className="mt-1 font-mono text-xs text-[#5C5B56]">
                    {order.courier}
                    {order.tracking_code ? ` · ${order.tracking_code}` : ""}
                  </p>
                </div>
              </div>

              {/* Progress Stepper */}
              <div className="mt-7 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {STEPS.map((step, idx) => {
                  const done = currentIdx >= idx && order.status !== "returned";
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs ${
                          done
                            ? "border-[#0F5132] bg-[#0F5132] text-white"
                            : "border-[#D8D4CA] bg-[#FAFAF8] text-[#9A9890]"
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </div>
                      <span
                        className={`mt-2 text-[10px] uppercase tracking-[0.1em] ${
                          done ? "font-semibold text-[#111111]" : "text-[#8E8C84]"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Ordered Items */}
              <div className="mt-7 border-t border-[#E5E2DA] pt-5">
                <div className="space-y-3">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <Package className="h-4 w-4 text-[#5C5B56]" />
                        <span className="font-medium text-[#111111]">
                          {item.name} ({item.color}, {item.size}) × {item.qty}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-[#5C5B56]">
                        {formatPKR(item.unitPricePkr * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2DA] pt-4">
                  <div className="flex items-center gap-2 text-xs text-[#5C5B56]">
                    <Truck className="h-4 w-4 text-[#0F5132]" />
                    <span>
                      Total: <strong className="font-mono text-[#111111]">{formatPKR(order.total_pkr)}</strong> ({order.payment_method.toUpperCase()})
                    </span>
                  </div>
                  <a
                    href={buildWhatsAppUrl(
                      `Salam Paragon Falcon! Checking status on order ${order.order_number} (${order.city}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5132] underline underline-offset-4"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Ask Support on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <StoreShell>
      <Suspense fallback={<div className="p-12 text-center text-xs">Loading tracker...</div>}>
        <TrackContent />
      </Suspense>
    </StoreShell>
  );
}
