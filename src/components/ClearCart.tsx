"use client";

import { useEffect } from "react";
import { clearCart } from "@/lib/cart";
import { track } from "@/lib/track";

export type PurchaseInfo = {
  transactionId: string;
  value: number; // CAD, due today
  tax: number;
  shipping: number;
  items: { item_id: string; item_name: string; price: number; quantity: number }[];
};

/**
 * Empties the saved cart once Stripe confirms the order, and records one
 * "purchase" analytics event per order (refreshing the page won't repeat it).
 */
export default function ClearCart({ purchase }: { purchase?: PurchaseInfo }) {
  useEffect(() => {
    clearCart();
    if (!purchase) return;
    const key = `rt-purchase-${purchase.transactionId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    track("purchase", {
      transaction_id: purchase.transactionId,
      currency: "CAD",
      value: purchase.value,
      tax: purchase.tax,
      shipping: purchase.shipping,
      items: purchase.items,
    });
  }, [purchase]);
  return null;
}
