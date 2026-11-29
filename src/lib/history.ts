"use client";

import { useSyncExternalStore } from "react";

/**
 * Recently viewed products, kept in this browser only (localStorage).
 * Powers "Recommended for you". Never sent to a server.
 */
const KEY = "rt-viewed";
const EVENT = "rt-viewed-change";
const MAX = 12;

function readRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

let cachedRaw: string | undefined;
let cached: string[] = [];
function getSnapshot(): string[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = JSON.parse(raw);
      cached = Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string").slice(0, MAX) : [];
    } catch {
      cached = [];
    }
  }
  return cached;
}

const EMPTY: string[] = [];

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Most recent first */
export function useViewed(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function recordView(slug: string) {
  const next = [slug, ...getSnapshot().filter((s) => s !== slug)].slice(0, MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function clearViewed() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
