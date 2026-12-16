import React from "react";
import Link from "next/link";
import { CheckCircle2, Lock, MessageCircle, Package, Truck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { hasOrderReceiptAccess, isAdminAuthenticated } from "@/lib/auth";
import { buildWhatsAppUrl, formatPKR } from "@/lib/constants";
import { getOrderByNumber } from "@/lib/db";
import { toPublicOrder } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const decodedOrderNumber = decodeURIComponent(orderNumber).trim();
  const [adminAuth, receiptAuth] = await Promise.all([
    isAdminAuthenticated(),
    hasOrderReceiptAccess(decodedOrderNumber),
  ]);

  const rawOrder = adminAuth || receiptAuth ? getOrderByNumber(decodedOrderNumber) : null;

  // Anti-IDOR: Never expose order existence or customer PII without valid signed receipt cookie or admin session
  if (!rawOrder) {
    return (
      <StoreShell>
        <div className="mx-auto max-w-xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="border border-[#E5E2DA] bg-white p-8 text-center sm:p-10">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F2EE] text-[#111111]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 font-serif text-3xl font-medium text-[#111111]">
              Verify Your Order to View Details
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#5C5B56]">
              For customer privacy, order receipts are only visible in the browser session that placed the order. To check status anytime, verify using your Order Number and checkout mobile number.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`/track?q=${encodeURIComponent(decodedOrderNumber)}`}
                className="inline-flex items-center gap-2 bg-[#111111] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:opacity-90"
              >
                <Truck className="h-4 w-4" />
                Track With Mobile Number
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 border border-[#111111] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#111111] hover:bg-[#F3F2EE]"
              >
                Back to Shop
              </Link>
            </div>
          </div>
        </div>
      </StoreShell>
    );
  }

  const order = toPublicOrder(rawOrder, { includeFullDelivery: true });

  const paymentLabel =
    order.payment_method === "cod"
      ? "Cash on Delivery (COD)"
      : order.payment_method === "jazzcash"
      ? "JazzCash"
      : order.payment_method === "easypaisa"
      ? "EasyPaisa"
      : "Meezan Bank IBFT";

  const whatsappText = `Salam Paragon Falcon! Confirming my order ${order.order_number}:\nName: ${order.customer_name}\nCity: ${order.city}\nPayment: ${paymentLabel}${
    order.payment_reference ? ` (Ref: ${order.payment_reference})` : ""
  }\nTotal: ${formatPKR(order.total_pkr)}`;

  return (
    <StoreShell>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="border border-[#E5E2DA] bg-white p-8 sm:p-10">
          <div className="flex items-center gap-3 text-[#0F5132]">
            <CheckCircle2 className="h-6 w-6" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Order Confirmed &amp; Logged
            </span>
          </div>

          <h1 className="mt-4 font-serif text-4xl font-medium text-[#111111]">
            Thank you, {order.customer_name.split(" ")[0]}.
          </h1>
          <p className="mt-2 text-sm text-[#5C5B56]">
            Your Paragon Falcon Drop 01 order is confirmed and queued for dispatch. Save your order number below to track delivery live.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#E5E2DA] bg-[#F3F2EE] px-5 py-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">Order Number</p>
              <p className="mt-0.5 font-mono text-xl font-semibold text-[#111111]">
                {order.order_number}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">Status</p>
              <span className="mt-1 inline-block bg-[#111111] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                {order.status}
              </span>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#5C5B56]">Assigned Courier</p>
              <p className="mt-0.5 text-xs font-semibold text-[#111111]">{order.courier}</p>
            </div>
          </div>

          {/* Items */}
          <div className="mt-8">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111]">
              Items Ordered
            </h2>
            <ul className="mt-4 divide-y divide-[#E5E2DA] border-y border-[#E5E2DA]">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-4 py-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-12 bg-[#F3F2EE] object-cover object-top"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#111111]">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#5C5B56]">
                        {item.color} · Size {item.size} × {item.qty}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {formatPKR(item.unitPricePkr * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Financial & Address Summary */}
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="border border-[#E5E2DA] p-4 text-xs">
              <p className="font-semibold uppercase tracking-[0.15em] text-[#111111]">
                Shipping Address
              </p>
              <p className="mt-2 text-[#3E3D39]">{order.customer_name}</p>
              {order.address && <p className="text-[#5C5B56]">{order.address}</p>}
              <p className="font-medium text-[#111111]">{order.city}, Pakistan</p>
              <p className="mt-1 font-mono text-[#5C5B56]">{order.phone}</p>
            </div>

            <div className="space-y-2 border border-[#E5E2DA] p-4 text-xs">
              <p className="font-semibold uppercase tracking-[0.15em] text-[#111111]">
                Payment Summary
              </p>
              <div className="flex justify-between text-[#5C5B56]">
                <span>Method</span>
                <span className="font-medium text-[#111111]">{paymentLabel}</span>
              </div>
              {order.payment_reference && (
                <div className="flex justify-between text-[#5C5B56]">
                  <span>Reference / TID</span>
                  <span className="font-mono text-[#111111]">{order.payment_reference}</span>
                </div>
              )}
              {order.discount_pkr > 0 && (
                <div className="flex justify-between text-[#0F5132]">
                  <span>Discount ({order.discount_code})</span>
                  <span className="font-mono">−{formatPKR(order.discount_pkr)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5C5B56]">
                <span>Delivery</span>
                <span className="font-mono">
                  {order.shipping_pkr === 0 ? "FREE" : formatPKR(order.shipping_pkr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5E2DA] pt-2 text-sm font-semibold text-[#111111]">
                <span>Total</span>
                <span className="font-mono">{formatPKR(order.total_pkr)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl(whatsappText)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 bg-[#0F5132] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm on WhatsApp
            </a>
            <Link
              href={`/track?q=${encodeURIComponent(order.order_number)}`}
              className="inline-flex flex-1 items-center justify-center gap-2 border border-[#111111] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#111111] hover:bg-[#F3F2EE]"
            >
              <Truck className="h-4 w-4" />
              Track Parcel Live
            </Link>
          </div>

          <div className="mt-4 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs text-[#5C5B56] underline underline-offset-4 hover:text-[#111111]"
            >
              <Package className="h-3.5 w-3.5" />
              Continue Exploring Drop 01
            </Link>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
