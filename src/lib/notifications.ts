import type { Order } from "./types";
import { formatPKR } from "./constants";
import { escapeHtml, isSafeHttpUrl } from "./sanitize";

export async function sendNewOrderNotifications(order: Order): Promise<void> {
  const alertEmail = process.env.FOUNDER_ALERT_EMAIL;
  const resendKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.ORDER_WEBHOOK_URL;

  const itemsText = order.items
    .map(
      (i) =>
        `• ${i.name} (${i.sku || "SKU"}) — Size: ${i.size}, Color: ${i.color}, Qty: ${i.qty} — Source: ${i.sourceUrl || "N/A"}`
    )
    .join("\n");

  const summaryText = `NEW PARAGON FALCON ORDER: ${order.order_number}
Customer: ${order.customer_name} (${order.phone})
Address: ${order.address}, ${order.city}, Pakistan
Payment: ${order.payment_method.toUpperCase()}${order.payment_reference ? ` (Ref: ${order.payment_reference})` : ""}
Collected: ${formatPKR(order.total_pkr)}
Supplier Cost: ${formatPKR(order.supplier_cost_pkr)}
Net Profit: +${formatPKR(order.net_profit_pkr)}

Items to Fulfill:
${itemsText}`;

  const tasks: Promise<unknown>[] = [];

  if (resendKey && alertEmail) {
    const htmlItems = order.items
      .map((i) => {
        const safeName = escapeHtml(i.name);
        const safeSize = escapeHtml(i.size);
        const safeColor = escapeHtml(i.color);
        const safeLink =
          i.sourceUrl && isSafeHttpUrl(i.sourceUrl)
            ? `<a href="${escapeHtml(i.sourceUrl)}" style="color:#0F5132;font-weight:600;">Open Supplier Link &rarr;</a>`
            : "Check Admin Panel";
        return `<li style="margin-bottom:8px;"><strong>${safeName}</strong> (${safeSize} / ${safeColor} &times; ${i.qty}) &mdash; ${safeLink}</li>`;
      })
      .join("");

    const safeOrderNo = escapeHtml(order.order_number);
    const safeCustomer = escapeHtml(order.customer_name);
    const safePhone = escapeHtml(order.phone);
    const safeAddress = escapeHtml(order.address);
    const safeCity = escapeHtml(order.city);
    const safePayment = escapeHtml(order.payment_method.toUpperCase());
    const safeRef = order.payment_reference ? escapeHtml(order.payment_reference) : "";

    tasks.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "PARAGON FALCON Orders <onboarding@resend.dev>",
          to: [alertEmail],
          subject: `New Order ${order.order_number} · ${formatPKR(order.total_pkr)} (+${formatPKR(order.net_profit_pkr)} Profit)`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e2da;padding:24px;">
              <h2 style="margin:0 0 8px;">New PARAGON FALCON Order: ${safeOrderNo}</h2>
              <p style="color:#0F5132;font-weight:700;font-size:16px;">
                Collected: ${escapeHtml(formatPKR(order.total_pkr))} | Cost: ${escapeHtml(formatPKR(order.supplier_cost_pkr))} | Net Profit: +${escapeHtml(formatPKR(order.net_profit_pkr))}
              </p>
              <hr style="border:none;border-top:1px solid #e5e2da;margin:16px 0;" />
              <p><strong>Customer:</strong> ${safeCustomer} (${safePhone})</p>
              <p><strong>Ship To:</strong><br/>${safeAddress}, ${safeCity}, Pakistan</p>
              <p><strong>Payment:</strong> ${safePayment} ${safeRef ? `(TID: ${safeRef})` : ""}</p>
              <h3>Items to Fulfill:</h3>
              <ul>${htmlItems}</ul>
            </div>
          `,
          text: summaryText,
        }),
      }).catch((err) => console.error("Resend alert error:", err instanceof Error ? err.message : "unknown"))
    );
  }

  if (webhookUrl && isSafeHttpUrl(webhookUrl)) {
    tasks.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "order.created",
          text: summaryText,
          orderNumber: order.order_number,
          totalPkr: order.total_pkr,
          city: order.city,
        }),
      }).catch((err) => console.error("Order webhook error:", err instanceof Error ? err.message : "unknown"))
    );
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}
