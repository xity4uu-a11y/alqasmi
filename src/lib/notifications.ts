import type { Order } from "./types";
import { formatPKR } from "./constants";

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
China Cost: ${formatPKR(order.supplier_cost_pkr)}
Net Profit: +${formatPKR(order.net_profit_pkr)}

Items to Order in China:
${itemsText}`;

  const tasks: Promise<unknown>[] = [];

  if (resendKey && alertEmail) {
    const htmlItems = order.items
      .map(
        (i) =>
          `<li style="margin-bottom:8px;"><strong>${i.name}</strong> (${i.size} / ${i.color} × ${i.qty}) — ${
            i.sourceUrl
              ? `<a href="${i.sourceUrl}" style="color:#0F5132;font-weight:600;">Open China Supplier →</a>`
              : "Check Admin Panel"
          }</li>`
      )
      .join("");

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
              <h2 style="margin:0 0 8px;">New PARAGON FALCON Dropship Order: ${order.order_number}</h2>
              <p style="color:#0F5132;font-weight:700;font-size:16px;">
                Collected: ${formatPKR(order.total_pkr)} | China Cost: ${formatPKR(order.supplier_cost_pkr)} | Net Profit: +${formatPKR(order.net_profit_pkr)}
              </p>
              <hr style="border:none;border-top:1px solid #e5e2da;margin:16px 0;" />
              <p><strong>Customer:</strong> ${order.customer_name} (${order.phone})</p>
              <p><strong>Ship To (Paste in China Supplier):</strong><br/>${order.address}, ${order.city}, Pakistan</p>
              <p><strong>Payment:</strong> ${order.payment_method.toUpperCase()} ${order.payment_reference ? `(TID: ${order.payment_reference})` : ""}</p>
              <h3>Items to Fulfill in China:</h3>
              <ul>${htmlItems}</ul>
            </div>
          `,
          text: summaryText,
        }),
      }).catch((err) => console.error("Resend alert error:", err))
    );
  }

  if (webhookUrl) {
    tasks.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "order.created",
          text: summaryText,
          order,
        }),
      }).catch((err) => console.error("Order webhook error:", err))
    );
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}
