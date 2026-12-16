import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "alqasmi_ops_session";
export const ORDER_RECEIPT_COOKIE = "pf_order_receipt";

const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const ORDER_RECEIPT_TTL_MS = 1000 * 60 * 60 * 2; // 2 hours
const MAX_CLOCK_SKEW_MS = 1000 * 60; // 1 minute

const DEV_ONLY_SESSION_FALLBACK = "pf-local-dev-only-session-key-do-not-use-in-prod";
const DEV_ONLY_PASSCODE_FALLBACK = "ALQASMI2026";

function getSigningSecret(): string | null {
  const configured = process.env.ALQASMI_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  // Fail-closed in production: never sign/verify with a hardcoded secret
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return DEV_ONLY_SESSION_FALLBACK;
}

export function getExpectedPasscode(): string | null {
  const configured = process.env.ALQASMI_ADMIN_PASSCODE?.trim();
  if (configured && configured.length > 0) {
    return configured;
  }
  // Fail-closed in production: refuse login if passcode env var is missing
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return DEV_ONLY_PASSCODE_FALLBACK;
}

export function verifyPasscode(candidate: string): boolean {
  const expected = getExpectedPasscode();
  if (!expected || !candidate) return false;
  const candidateHash = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const expectedHash = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(candidateHash, expectedHash);
}

function signPayload(payload: string): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}.${sig}`).toString("base64url");
}

function verifySignedPayload(token: string | undefined): string | null {
  if (!token) return null;
  const secret = getSigningSecret();
  if (!secret) return null;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const lastDot = decoded.lastIndexOf(".");
    if (lastDot === -1) return null;
    const payload = decoded.slice(0, lastDot);
    const sig = decoded.slice(lastDot + 1);
    const expected = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");
    if (sig.length !== expected.length) return null;
    const valid = crypto.timingSafeEqual(
      Buffer.from(sig, "utf8"),
      Buffer.from(expected, "utf8")
    );
    return valid ? payload : null;
  } catch {
    return null;
  }
}

export function createSessionToken(): string {
  const token = signPayload(`founder:${Date.now()}`);
  if (!token) {
    throw new Error("Admin session signing secret is not configured.");
  }
  return token;
}

export function verifySessionToken(token: string | undefined): boolean {
  const payload = verifySignedPayload(token);
  if (!payload || !payload.startsWith("founder:")) return false;
  const issuedAt = Number(payload.slice("founder:".length));
  if (!Number.isFinite(issuedAt)) return false;
  const now = Date.now();
  if (issuedAt > now + MAX_CLOCK_SKEW_MS) return false;
  if (now - issuedAt > ADMIN_SESSION_TTL_MS) return false;
  return true;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function createOrderReceiptToken(orderNumber: string): string | null {
  const normalized = orderNumber.trim().toUpperCase();
  return signPayload(`order:${normalized}:${Date.now()}`);
}

export function verifyOrderReceiptToken(
  token: string | undefined,
  expectedOrderNumber: string
): boolean {
  const payload = verifySignedPayload(token);
  if (!payload || !payload.startsWith("order:")) return false;
  const rest = payload.slice("order:".length);
  const sep = rest.lastIndexOf(":");
  if (sep === -1) return false;
  const tokenOrder = rest.slice(0, sep);
  const issuedAt = Number(rest.slice(sep + 1));
  if (!Number.isFinite(issuedAt)) return false;
  const now = Date.now();
  if (issuedAt > now + MAX_CLOCK_SKEW_MS) return false;
  if (now - issuedAt > ORDER_RECEIPT_TTL_MS) return false;
  const expected = expectedOrderNumber.trim().toUpperCase();
  if (tokenOrder.length !== expected.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(tokenOrder, "utf8"),
    Buffer.from(expected, "utf8")
  );
}

export async function hasOrderReceiptAccess(orderNumber: string): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ORDER_RECEIPT_COOKIE)?.value;
  return verifyOrderReceiptToken(token, orderNumber);
}

/**
 * Defense-in-depth CSRF check for state-changing admin routes.
 * When an Origin header is present, confirms it matches the request host.
 */
export function isSameOriginRequest(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
