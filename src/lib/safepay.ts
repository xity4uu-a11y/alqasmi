import crypto from "crypto";

export interface SafepayConfig {
  enabled: boolean;
  env: "sandbox" | "production";
  apiKey: string;
  webhookSecret: string;
  baseUrl: string;
}

export function getSafepayConfig(): SafepayConfig {
  const apiKey = process.env.SAFEPAY_API_KEY || "";
  const webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET || "";
  const env = process.env.SAFEPAY_ENV === "production" ? "production" : "sandbox";
  const baseUrl =
    env === "production"
      ? "https://api.getsafepay.com"
      : "https://sandbox.api.getsafepay.com";

  return {
    enabled: Boolean(apiKey),
    env,
    apiKey,
    webhookSecret,
    baseUrl,
  };
}

export async function createSafepayCheckoutSession(params: {
  orderNumber: string;
  amountPkr: number;
  siteUrl: string;
}): Promise<{ checkoutUrl: string; tracker: string }> {
  const cfg = getSafepayConfig();
  if (!cfg.enabled) {
    throw new Error(
      "Safepay Pakistan is not configured yet. Add SAFEPAY_API_KEY in Vercel Environment Variables."
    );
  }

  const initRes = await fetch(`${cfg.baseUrl}/order/v1/init`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client: cfg.apiKey,
      amount: Math.round(params.amountPkr),
      currency: "PKR",
      environment: cfg.env,
    }),
  });

  if (!initRes.ok) {
    const text = await initRes.text();
    throw new Error(`Safepay init failed (${initRes.status}): ${text}`);
  }

  const json = (await initRes.json()) as { data?: { token?: string } };
  const tracker = json.data?.token;
  if (!tracker) {
    throw new Error("Safepay did not return a payment tracker token.");
  }

  const redirectUrl = `${params.siteUrl}/order/${encodeURIComponent(params.orderNumber)}?paid=safepay`;
  const cancelUrl = `${params.siteUrl}/checkout?cancelled=1`;
  const checkoutHost =
    cfg.env === "production"
      ? "https://getsafepay.com/checkout/pay"
      : "https://sandbox.api.getsafepay.com/checkout/pay";

  const query = new URLSearchParams({
    env: cfg.env,
    beacon: tracker,
    source: "custom",
    order_id: params.orderNumber,
    redirect_url: redirectUrl,
    cancel_url: cancelUrl,
  });

  return {
    tracker,
    checkoutUrl: `${checkoutHost}?${query.toString()}`,
  };
}

export function verifySafepaySignature(rawBody: string, signatureHeader: string | null): boolean {
  const cfg = getSafepayConfig();
  if (!cfg.webhookSecret || !signatureHeader) return false;
  const expected = crypto
    .createHmac("sha256", cfg.webhookSecret)
    .update(rawBody)
    .digest("hex");
  if (expected.length !== signatureHeader.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
}
