import type { NextRequest } from "next/server";

interface Bucket {
  timestamps: number[];
  windowMs: number;
}

const MAX_BUCKETS = 2000;
const globalLimiter = globalThis as unknown as {
  __pfRateLimits?: Map<string, Bucket>;
};

function getStore(): Map<string, Bucket> {
  if (!globalLimiter.__pfRateLimits) {
    globalLimiter.__pfRateLimits = new Map<string, Bucket>();
  }
  return globalLimiter.__pfRateLimits;
}

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first && first.length <= 64) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) return realIp;
  return "unknown";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const store = getStore();
  const now = Date.now();
  const cutoff = now - windowMs;

  // Prune stale buckets if store grows large to prevent memory exhaustion
  if (store.size >= MAX_BUCKETS) {
    for (const [k, b] of store.entries()) {
      const fresh = b.timestamps.filter((t) => t > now - b.windowMs);
      if (fresh.length === 0) {
        store.delete(k);
      } else {
        b.timestamps = fresh;
      }
      if (store.size < MAX_BUCKETS * 0.75) break;
    }
    if (store.size >= MAX_BUCKETS) {
      const oldestKey = store.keys().next().value;
      if (oldestKey) store.delete(oldestKey);
    }
  }

  const existing = store.get(key);
  const recent = existing
    ? existing.timestamps.filter((t) => t > cutoff)
    : [];

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, { timestamps: recent, windowMs });
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  recent.push(now);
  store.set(key, { timestamps: recent, windowMs });
  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSec: 0,
  };
}
