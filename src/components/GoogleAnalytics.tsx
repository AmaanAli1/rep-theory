"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useConsent } from "@/lib/consent";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/** Remove GA's first-party cookies when consent is withdrawn */
function clearGaCookies() {
  const host = window.location.hostname;
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0]?.trim();
    if (name && (name === "_ga" || name.startsWith("_ga_"))) {
      for (const domain of [host, `.${host}`, ""]) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
      }
    }
  }
}

/**
 * Google Analytics 4, loaded ONLY after the visitor accepts analytics cookies
 * in the cookie banner or settings. Until then nothing from Google runs.
 * Sends a page_view on every client-side navigation.
 */
export default function GoogleAnalytics() {
  const consent = useConsent();
  const pathname = usePathname();
  const loaded = useRef(false);
  const allowed = Boolean(GA_ID && consent?.analytics);

  useEffect(() => {
    if (!GA_ID) return;
    if (!allowed) {
      if (loaded.current) {
        window.gtag?.("consent", "update", { analytics_storage: "denied" });
        clearGaCookies();
      }
      return;
    }
    if (!loaded.current) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };
      window.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("js", new Date());
      window.gtag("config", GA_ID, { send_page_view: false, anonymize_ip: true });
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
      document.head.appendChild(s);
      loaded.current = true;
      // Events that fired before GA was ready (e.g. view_item on first load)
      for (const [name, params] of window.__rtQueue ?? []) window.gtag("event", name, params);
      window.__rtQueue = [];
    } else {
      window.gtag?.("consent", "update", { analytics_storage: "granted" });
    }
  }, [allowed]);

  // Page views (also fires once right after consent is given)
  useEffect(() => {
    if (!allowed) return;
    window.gtag?.("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [allowed, pathname]);

  return null;
}
