import "server-only";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

/**
 * Upstash Redis, connected through Vercel's Storage integration.
 * Vercel names the variables KV_REST_API_*; Upstash's own setup uses
 * UPSTASH_REDIS_REST_*. Either works. Returns null when not configured,
 * so the site still builds and runs (features then say they're offline).
 */
let client: Redis | null | undefined;
export function getRedis(): Redis | null {
  if (client !== undefined) return client;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

const limiters = new Map<string, Ratelimit>();
const memory = new Map<string, number[]>(); // fallback when Redis is missing

/**
 * Sliding-window rate limit per visitor. `name` separates features
 * (reviews, contact, checkout) so one can't use up another's allowance.
 */
export async function rateLimit(
  name: string,
  id: string,
  limit: number,
  windowSeconds: number,
): Promise<{ ok: boolean; retryAfter: number }> {
  const redis = getRedis();
  if (redis) {
    const key = `${name}:${limit}:${windowSeconds}`;
    let rl = limiters.get(key);
    if (!rl) {
      rl = new Ratelimit({
        redis,
        prefix: `rl:${name}`,
        limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      });
      limiters.set(key, rl);
    }
    const res = await rl.limit(id);
    return {
      ok: res.success,
      retryAfter: Math.max(1, Math.ceil((res.reset - Date.now()) / 1000)),
    };
  }
  // Per-instance memory fallback (development / no Redis)
  const now = Date.now();
  const key = `${name}:${id}`;
  const hits = (memory.get(key) ?? []).filter(
    (t) => now - t < windowSeconds * 1000,
  );
  if (hits.length >= limit) {
    return {
      ok: false,
      retryAfter: Math.ceil((hits[0] + windowSeconds * 1000 - now) / 1000),
    };
  }
  hits.push(now);
  memory.set(key, hits);
  return { ok: true, retryAfter: 0 };
}

/** Best-effort visitor id: the client IP Vercel passes along */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (
    fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown"
  );
}

/**
 * Basic CSRF protection for our JSON endpoints: browsers always send Origin
 * on cross-site POSTs, so reject any that come from another site.
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers, curl in dev
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

/** Trim, collapse whitespace, strip control characters, cap length */
export function cleanInput(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

export const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

/** Reject obvious link spam */
export function hasLink(text: string): boolean {
  return /(https?:\/\/|www\.|\.(com|net|ru|xyz|top)\b)/i.test(text);
}

/** Short, readable ids without look-alike characters */
export function shortCode(n = 5): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
