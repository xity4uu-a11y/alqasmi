import type { Order } from "./types";

const CJ_BASE = "https://developers.cjdropshipping.com/api2.0/v1";

export function isCJConfigured(): boolean {
  return Boolean(process.env.CJ_API_KEY);
}

async function getCJAccessToken(): Promise<string> {
  const apiKey = process.env.CJ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "CJdropshipping API key not set. Add CJ_API_KEY from your CJdropshipping Developer Center to push orders automatically."
    );
  }

  const res = await fetch(`${CJ_BASE}/authentication/getAccessToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey }),
  });
  const data = (await res.json()) as {
    result?: boolean;
    message?: string;
    data?: { accessToken?: string };
  };
  if (!res.ok || !data.result || !data.data?.accessToken) {
    throw new Error(data.message || "CJdropshipping authentication failed.");
  }
  return data.data.accessToken;
}

export async function pushOrderToCJ(params: {
  order: Order;
  cjVariantId: string;
  logisticName?: string;
}): Promise<{ cjOrderId: string; rawMessage: string }> {
  const token = await getCJAccessToken();
  const { order, cjVariantId, logisticName = "CJPacket Ordinary" } = params;

  const cleanPhone = order.phone.startsWith("+92")
    ? order.phone
    : `+92${order.phone.replace(/^0/, "").replace(/\D/g, "")}`;

  const payload = {
    orderNumber: order.order_number,
    shippingZip: "75500",
    shippingCountryCode: "PK",
    shippingCountry: "Pakistan",
    shippingProvince: order.city,
    shippingCity: order.city,
    shippingAddress: order.address,
    shippingCustomerName: order.customer_name,
    shippingPhone: cleanPhone,
    logisticName,
    fromCountryCode: "CN",
    products: order.items.map((item) => ({
      vid: cjVariantId,
      quantity: item.qty,
    })),
  };

  const res = await fetch(`${CJ_BASE}/shopping/order/createOrderV2`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "CJ-Access-Token": token,
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json()) as {
    result?: boolean;
    message?: string;
    data?: { orderId?: string };
  };

  if (!res.ok || !data.result || !data.data?.orderId) {
    throw new Error(data.message || "CJdropshipping rejected the order payload.");
  }

  return {
    cjOrderId: data.data.orderId,
    rawMessage: data.message || "Order created on CJdropshipping.",
  };
}
