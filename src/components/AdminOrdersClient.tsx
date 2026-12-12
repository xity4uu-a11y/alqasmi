"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  MessageCircle,
  Printer,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { buildCustomerWhatsAppUrl, formatPKR } from "@/lib/constants";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: { id: OrderStatus; label: string }[] = [
  { id: "pending", label: "Pending China Order" },
  { id: "confirmed", label: "Confirmed" },
  { id: "ordered_china", label: "Ordered in China" },
  { id: "shipped_china", label: "Shipped from China" },
  { id: "dispatched", label: "In Pakistan Courier" },
  { id: "delivered", label: "Delivered" },
  { id: "returned", label: "Returned" },
];

const COURIERS = [
  "SpeedAF / PostEx Direct",
  "SpeedAF / PostEx Express",
  "Yanwen / TCS Express",
  "Cainiao / TCS",
  "CJ Packet Pakistan",
  "PostEx COD Local",
  "TCS Overnight Express",
];

export function AdminOrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [fulfillOrder, setFulfillOrder] = useState<Order | null>(null);
  const [slipOrder, setSlipOrder] = useState<Order | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<number | null>(null);

  // China Fulfillment Modal fields
  const [chinaOrderInput, setChinaOrderInput] = useState("");
  const [trackingInput, setTrackingInput] = useState("");
  const [statusInput, setStatusInput] = useState<OrderStatus>("ordered_china");
  const [cjVariantId, setCjVariantId] = useState("");
  const [cjPushing, setCjPushing] = useState(false);
  const [cjFeedback, setCjFeedback] = useState("");

  const filtered =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const openFulfillModal = (order: Order) => {
    setFulfillOrder(order);
    setChinaOrderInput(order.china_order_id || "");
    setTrackingInput(order.tracking_code || "");
    setStatusInput(
      order.status === "pending" || order.status === "confirmed"
        ? "ordered_china"
        : order.status
    );
    setCjFeedback("");
  };

  const handlePushToCJ = async () => {
    if (!fulfillOrder || !cjVariantId.trim()) {
      setCjFeedback("Enter the CJdropshipping Variant ID (vid) from your CJ sourcing dashboard first.");
      return;
    }
    setCjPushing(true);
    setCjFeedback("");
    try {
      const res = await fetch("/api/admin/cjdropshipping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: fulfillOrder.id,
          cjVariantId: cjVariantId.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCjFeedback(data.error || "CJ API push failed.");
      } else {
        setOrders((prev) => prev.map((o) => (o.id === fulfillOrder.id ? data.order : o)));
        setFulfillOrder(data.order);
        setChinaOrderInput(data.cjOrderId);
        setStatusInput("ordered_china");
        setCjFeedback(`✓ Pushed to CJdropshipping! Order ID: ${data.cjOrderId}`);
      }
    } finally {
      setCjPushing(false);
    }
  };

  const copyPakistanAddress = (o: Order) => {
    const cleanPhone = o.phone.startsWith("+92")
      ? o.phone
      : `+92 ${o.phone.replace(/^0/, "")}`;
    const formatted = `Recipient: ${o.customer_name}\nPhone: ${cleanPhone}\nStreet Address: ${o.address}\nCity: ${o.city}\nCountry: Pakistan\nOrder Ref: ${o.order_number}`;
    navigator.clipboard?.writeText(formatted);
    setCopiedOrderId(o.id);
    setTimeout(() => setCopiedOrderId(null), 1800);
  };

  const updateOrder = async (
    id: number,
    patch: {
      status?: OrderStatus;
      courier?: string;
      china_order_id?: string | null;
      tracking_code?: string | null;
    }
  ) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
        if (fulfillOrder?.id === id) {
          setFulfillOrder(data.order);
        }
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveChinaFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fulfillOrder) return;
    await updateOrder(fulfillOrder.id, {
      china_order_id: chinaOrderInput.trim() || null,
      tracking_code: trackingInput.trim() || null,
      status: statusInput,
    });
    setFulfillOrder(null);
  };

  return (
    <div>
      {/* Dropshipping Action Banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-[#0F5132]/30 bg-[#0F5132]/5 px-5 py-4 text-xs">
        <div>
          <p className="font-semibold uppercase tracking-[0.14em] text-[#0F5132]">
            1-Click China → Pakistan Dropshipping Workflow
          </p>
          <p className="mt-1 text-[#3E3D39]">
            When a real customer orders on PARAGON FALCON, click <strong>Fulfill in China</strong> → copy their exact Pakistan address → click the China supplier URL → place order directly to the customer&apos;s doorstep → paste the China Order ID &amp; Tracking #.
          </p>
        </div>
        <a
          href="/api/admin/export-sheet?format=csv&tab=orders"
          className="shrink-0 border border-[#111111] bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111] hover:bg-[#111111] hover:text-white"
        >
          Export Orders CSV
        </a>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`border px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] ${
            statusFilter === "all"
              ? "border-[#111111] bg-[#111111] text-white"
              : "border-[#E5E2DA] bg-white text-[#5C5B56] hover:border-[#111111]"
          }`}
        >
          All ({orders.length})
        </button>
        {STATUSES.map((st) => {
          const count = orders.filter((o) => o.status === st.id).length;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`border px-3 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                statusFilter === st.id
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[#E5E2DA] bg-white text-[#5C5B56] hover:border-[#111111]"
              }`}
            >
              {st.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="mt-6 overflow-x-auto border border-[#E5E2DA] bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5E2DA] bg-[#F3F2EE] text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
              <th className="px-4 py-3.5">Order &amp; China Ref</th>
              <th className="px-4 py-3.5">Customer &amp; PK Address</th>
              <th className="px-4 py-3.5">Ordered Items &amp; Source</th>
              <th className="px-4 py-3.5">Revenue &amp; Net Profit</th>
              <th className="px-4 py-3.5">Dropship Status</th>
              <th className="px-4 py-3.5 text-right">China Fulfillment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2DA]">
            {filtered.map((o) => {
              const supplierCost =
                o.supplier_cost_pkr ||
                o.items.reduce((s, i) => s + (i.landedCostPkr || 0) * i.qty, 0);
              const netProfit = o.net_profit_pkr || o.total_pkr - supplierCost;
              const needsChinaOrder = !o.china_order_id && o.status !== "delivered" && o.status !== "returned";

              return (
                <tr key={o.id} className="hover:bg-[#FAFAF8]">
                  <td className="px-4 py-4 align-top">
                    <p className="font-mono font-semibold text-[#111111]">{o.order_number}</p>
                    <p className="mt-0.5 text-[11px] text-[#8E8C84]">{o.created_at.slice(0, 10)}</p>
                    {o.china_order_id ? (
                      <p className="mt-1 inline-flex items-center gap-1 bg-[#0F5132]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0F5132]">
                        <Globe className="h-3 w-3" />
                        {o.china_order_id}
                      </p>
                    ) : (
                      <p className="mt-1 inline-block bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                        Not Placed in China Yet
                      </p>
                    )}
                    {o.tracking_code && (
                      <p className="mt-1 flex items-center gap-1 font-mono text-[10px] text-[#5C5B56]">
                        <Truck className="h-3 w-3" />
                        {o.tracking_code}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-4 align-top">
                    <p className="font-semibold text-[#111111]">{o.customer_name}</p>
                    <p className="font-mono text-[11px] text-[#5C5B56]">{o.phone}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#111111]">{o.city}</p>
                    <p className="max-w-[210px] text-[10px] text-[#5C5B56]">{o.address}</p>
                    <button
                      type="button"
                      onClick={() => copyPakistanAddress(o)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0B57D0] hover:underline"
                    >
                      {copiedOrderId === o.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#0F5132]" />
                          Address Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy PK Address
                        </>
                      )}
                    </button>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <ul className="space-y-2">
                      {o.items.map((it, i) => (
                        <li key={i} className="text-[11px]">
                          <p className="font-medium text-[#111111]">
                            {it.name}{" "}
                            <span className="font-mono text-[#5C5B56]">
                              ({it.size} / {it.color} × {it.qty})
                            </span>
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {it.sourceUrl && (
                              <a
                                href={it.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 border border-[#D8D4CA] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#0B57D0] hover:border-[#0B57D0]"
                              >
                                Made-in-China
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            )}
                            {it.dropshipSearchUrl && (
                              <a
                                href={it.dropshipSearchUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 bg-[#F3F2EE] px-1.5 py-0.5 text-[10px] text-[#111111] hover:bg-[#111111] hover:text-white"
                              >
                                <ShoppingCart className="h-2.5 w-2.5" />
                                1-pc AliExpress
                              </a>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </td>

                  <td className="px-4 py-4 align-top font-mono">
                    <p className="font-semibold text-[#111111]">
                      Paid: {formatPKR(o.total_pkr)}
                    </p>
                    <p className="text-[10px] text-[#5C5B56]">
                      China Cost: {formatPKR(supplierCost)}
                    </p>
                    <p className="mt-1 inline-block bg-[#0F5132]/10 px-1.5 py-0.5 text-[11px] font-bold text-[#0F5132]">
                      +{formatPKR(netProfit)} Profit
                    </p>
                    <p className="mt-1 text-[10px] uppercase text-[#8E8C84]">
                      {o.payment_method.replace("_", " ")}
                      {o.payment_reference ? ` · ${o.payment_reference}` : ""}
                    </p>
                  </td>

                  <td className="px-4 py-4 align-top space-y-2">
                    <select
                      value={o.status}
                      disabled={savingId === o.id}
                      onChange={(e) =>
                        updateOrder(o.id, { status: e.target.value as OrderStatus })
                      }
                      className={`w-full border px-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] outline-none ${
                        o.status === "delivered"
                          ? "border-[#0F5132] bg-[#0F5132]/10 text-[#0F5132]"
                          : o.status === "ordered_china" || o.status === "shipped_china"
                          ? "border-blue-300 bg-blue-50 text-blue-900"
                          : o.status === "pending"
                          ? "border-amber-400 bg-amber-50 text-amber-900"
                          : "border-[#D8D4CA] bg-white text-[#111111]"
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={o.courier}
                      disabled={savingId === o.id}
                      onChange={(e) => updateOrder(o.id, { courier: e.target.value })}
                      className="w-full border border-[#E5E2DA] bg-[#FAFAF8] px-2 py-1 text-[10px] text-[#5C5B56]"
                    >
                      {COURIERS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-4 align-top text-right">
                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() => openFulfillModal(o)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          needsChinaOrder
                            ? "bg-[#0F5132] text-white hover:opacity-90"
                            : "bg-[#111111] text-white hover:opacity-90"
                        }`}
                      >
                        <Globe className="h-3.5 w-3.5" />
                        {needsChinaOrder ? "Fulfill in China" : "China Tracking"}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSlipOrder(o)}
                          title="Print Dispatch Slip"
                          className="border border-[#D8D4CA] bg-white p-1.5 text-[#111111] hover:border-[#111111]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={buildCustomerWhatsAppUrl(
                            o.phone,
                            `Salam ${o.customer_name}! Your PARAGON FALCON order ${o.order_number} status is now *${o.status.replace("_", " ").toUpperCase()}*${
                              o.tracking_code ? ` (Tracking: ${o.tracking_code})` : ""
                            }. Track live at paragon-falcon.vercel.app/track`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          title="Send WhatsApp Update"
                          className="border border-[#0F5132]/30 bg-[#0F5132]/5 p-1.5 text-[#0F5132] hover:bg-[#0F5132] hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 1-Click China Dropship Fulfillment Modal */}
      {fulfillOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#E5E2DA] bg-[#FAFAF8] p-7 shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E5E2DA] pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F5132]">
                  Direct China Dropshipping Fulfillment
                </p>
                <h2 className="mt-1 font-serif text-3xl font-medium text-[#111111]">
                  Fulfill Order {fulfillOrder.order_number}
                </h2>
              </div>
              <button type="button" onClick={() => setFulfillOrder(null)}>
                <X className="h-5 w-5 text-[#5C5B56]" />
              </button>
            </div>

            {/* Step 1: Copy Customer Pakistan Address */}
            <div className="mt-5 border border-[#E5E2DA] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                  Step 1 — Copy Customer&apos;s Pakistan Shipping Address
                </span>
                <button
                  type="button"
                  onClick={() => copyPakistanAddress(fulfillOrder)}
                  className="inline-flex items-center gap-1.5 bg-[#111111] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white"
                >
                  {copiedOrderId === fulfillOrder.id ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy Address
                    </>
                  )}
                </button>
              </div>
              <div className="mt-3 bg-[#F3F2EE] p-3 font-mono text-xs leading-relaxed text-[#111111]">
                <p>Recipient: {fulfillOrder.customer_name}</p>
                <p>
                  Phone:{" "}
                  {fulfillOrder.phone.startsWith("+92")
                    ? fulfillOrder.phone
                    : `+92 ${fulfillOrder.phone.replace(/^0/, "")}`}
                </p>
                <p>Address: {fulfillOrder.address}</p>
                <p>City / Country: {fulfillOrder.city}, Pakistan</p>
              </div>
            </div>

            {/* Step 2: Open China Supplier Link for Each Item */}
            <div className="mt-4 border border-[#E5E2DA] bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                Step 2 — Place Order on China Supplier Using Copied Address
              </p>
              <div className="mt-3 space-y-3">
                {fulfillOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E2DA] bg-[#FAFAF8] p-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#111111]">{item.name}</p>
                      <p className="font-mono text-[11px] text-[#5C5B56]">
                        SKU: {item.sku || "ALQ"} · Size: <strong>{item.size}</strong> · Color:{" "}
                        <strong>{item.color}</strong> · Qty: <strong>{item.qty}</strong>
                      </p>
                      {item.supplierName && (
                        <p className="text-[10px] text-[#0F5132]">{item.supplierName}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {item.sourceUrl && (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 bg-[#0F5132] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                        >
                          Open Made-in-China
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {item.dropshipSearchUrl && (
                        <a
                          href={item.dropshipSearchUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 border border-[#111111] bg-white px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111]"
                        >
                          1-pc AliExpress
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 2B: Automated CJdropshipping API Push */}
            <div className="mt-4 border border-[#0F5132]/30 bg-[#0F5132]/5 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F5132]">
                Optional — 1-Click Push via CJdropshipping API (v2.0)
              </p>
              <p className="mt-1 text-[11px] text-[#3E3D39]">
                If you linked your <code className="font-mono">CJ_API_KEY</code> in Go-Live Launchpad, enter the CJ Variant ID (<code className="font-mono">vid</code>) to automatically send this Pakistan address into CJdropshipping.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={cjVariantId}
                  onChange={(e) => setCjVariantId(e.target.value)}
                  placeholder="CJ Variant ID (e.g. 17654231098234)"
                  className="flex-1 border border-[#D8D4CA] bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#111111]"
                />
                <button
                  type="button"
                  disabled={cjPushing}
                  onClick={handlePushToCJ}
                  className="bg-[#0F5132] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:opacity-90 disabled:opacity-50"
                >
                  {cjPushing ? "Pushing to CJ..." : "Auto-Push to CJ API"}
                </button>
              </div>
              {cjFeedback && (
                <p className="mt-2 text-xs font-medium text-[#111111]">{cjFeedback}</p>
              )}
            </div>

            {/* Step 3: Record China Order ID & International Tracking */}
            <form
              onSubmit={handleSaveChinaFulfillment}
              className="mt-4 border border-[#111111] bg-white p-4 space-y-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                Step 3 — Log China Supplier Order ID &amp; International Tracking
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    China Order ID
                  </label>
                  <input
                    type="text"
                    value={chinaOrderInput}
                    onChange={(e) => setChinaOrderInput(e.target.value)}
                    placeholder="e.g. CN-CJ-884120"
                    className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    SpeedAF / Yanwen Tracking #
                  </label>
                  <input
                    type="text"
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    placeholder="e.g. SPEEDAF-PK90123"
                    className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    Fulfillment Status
                  </label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value as OrderStatus)}
                    className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 text-xs font-medium"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5E2DA] pt-3">
                <p className="font-mono text-xs text-[#0F5132]">
                  Your Net Profit on this order:{" "}
                  <strong>
                    +{formatPKR(fulfillOrder.net_profit_pkr || fulfillOrder.total_pkr - fulfillOrder.supplier_cost_pkr)}
                  </strong>
                </p>
                <button
                  type="submit"
                  className="bg-[#111111] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
                >
                  Save &amp; Update Live Tracker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Dispatch Slip Modal */}
      {slipOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border-2 border-[#111111] bg-white p-6">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3">
              <div>
                <p className="font-serif text-2xl font-semibold tracking-[0.22em]">PARAGON FALCON</p>
                <p className="font-mono text-[10px] uppercase">Direct Import Dropship Summary</p>
              </div>
              <button type="button" onClick={() => setSlipOrder(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-b border-[#E5E2DA] pb-4 text-xs">
              <div>
                <p className="text-[10px] uppercase text-[#5C5B56]">Order #</p>
                <p className="font-mono font-bold">{slipOrder.order_number}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[#5C5B56]">China Ref</p>
                <p className="font-mono font-semibold">{slipOrder.china_order_id || "Pending"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[#5C5B56]">Amount</p>
                <p className="font-mono font-bold">
                  {slipOrder.payment_method === "cod"
                    ? `COD ${formatPKR(slipOrder.total_pkr)}`
                    : "PREPAID"}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[#5C5B56]">Tracking ID</p>
                <p className="font-mono">{slipOrder.tracking_code || "Pending"}</p>
              </div>
            </div>
            <div className="mt-4 text-xs">
              <p className="text-[10px] uppercase text-[#5C5B56]">Deliver To</p>
              <p className="mt-1 font-semibold">{slipOrder.customer_name}</p>
              <p>{slipOrder.address}</p>
              <p className="font-bold uppercase">{slipOrder.city}, Pakistan</p>
              <p className="mt-1 font-mono">{slipOrder.phone}</p>
            </div>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 bg-[#111111] py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                Print Slip
              </button>
              <button
                type="button"
                onClick={() => setSlipOrder(null)}
                className="border border-[#111111] px-4 py-2.5 text-xs uppercase tracking-[0.14em]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
