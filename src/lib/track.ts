"use client";

import { track as vercelTrack } from "@vercel/analytics";

type Params = Record<string, string | number | boolean | undefined | object>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    __rtQueue?: [string, Params][];
  }
}

/**
 * Send one event to our analytics.
 * - Google Analytics 4: only exists after the visitor accepts analytics
 *   cookies (see GoogleAnalytics.tsx), so this is a no-op until then.
 * - Vercel Web Analytics: cookieless; flat values only.
 */
export function track(name: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  try {
    if (window.gtag) window.gtag("event", name, params);
    // GA may still be starting on a fresh page load: hold the event for it
    else {
      const q = (window.__rtQueue ??= []);
      if (q.length < 50) q.push([name, params]);
    }
  } catch {}
  try {
    const flat: Record<string, string | number | boolean> = {};
    for (const [k, v] of Object.entries(params)) {
      if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") flat[k] = v;
    }
    vercelTrack(name, flat);
  } catch {}
}
