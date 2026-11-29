import { describe, expect, it } from "vitest";
import {
  cleanText,
  FREE_SHIPPING_OVER_CENTS,
  lineKey,
  money,
  priceCart,
  SHIPPING_CENTS,
  validateLine,
  type CartLine,
} from "@/lib/pricing";

const line = (slug: string, qty = 1, extra: Partial<CartLine> = {}): CartLine => ({
  key: slug,
  slug,
  qty,
  ...extra,
});

describe("priceCart", () => {
  it("charges shipping on small gear orders and adds 13% HST on top", () => {
    const t = priceCart([line("barbell-clips")]); // $24
    expect(t.subtotalCents).toBe(2400);
    expect(t.shippingCents).toBe(SHIPPING_CENTS);
    expect(t.taxCents).toBe(Math.round((2400 + SHIPPING_CENTS) * 0.13));
    expect(t.totalCents).toBe(2400 + SHIPPING_CENTS + t.taxCents);
  });

  it("ships free once gear reaches $75", () => {
    const t = priceCart([line("neutral-grip-lat-bar"), line("barbell-clips")]); // $65 + $24
    expect(t.subtotalCents).toBeGreaterThanOrEqual(FREE_SHIPPING_OVER_CENTS);
    expect(t.shippingCents).toBe(0);
  });

  it("never charges shipping on digital programs", () => {
    const t = priceCart([line("hypertrophy-program")]);
    expect(t.hasGear).toBe(false);
    expect(t.shippingCents).toBe(0);
  });

  it("allows only one coaching subscription per order and reports the monthly price", () => {
    const t = priceCart([line("one-on-one-coaching"), line("one-on-one-coaching")]);
    expect(t.lines).toHaveLength(1);
    expect(t.hasSubscription).toBe(true);
    expect(t.monthlyCents).toBe(12900);
    expect(t.monthlyWithTaxCents).toBe(12900 + Math.round(12900 * 0.13));
  });

  it("drops products that don't exist", () => {
    expect(priceCart([line("free-money")]).lines).toHaveLength(0);
  });

  it("formats Canadian dollars", () => {
    expect(money(4971)).toBe("$49.71");
  });
});

describe("validateLine (server-side cart check)", () => {
  it("accepts a real product with real options", () => {
    const l = validateLine({ slug: "figure-8-straps", qty: 2, colour: "Navy", choice: "M" });
    expect(l).toMatchObject({ slug: "figure-8-straps", qty: 2, colour: "Navy", choice: "M" });
    expect(l?.key).toBe(lineKey({ slug: "figure-8-straps", colour: "Navy", choice: "M" }));
  });

  it.each([
    ["unknown product", { slug: "nope", qty: 1 }],
    ["made-up colour", { slug: "figure-8-straps", qty: 1, colour: "Gold", choice: "M" }],
    ["made-up size", { slug: "figure-8-straps", qty: 1, colour: "Navy", choice: "XXL" }],
    ["zero quantity", { slug: "barbell-clips", qty: 0, colour: "Black" }],
    ["fractional quantity", { slug: "barbell-clips", qty: 1.5, colour: "Black" }],
    ["not an object", "barbell-clips"],
  ])("rejects a %s", (_label, raw) => {
    expect(validateLine(raw)).toBeNull();
  });

  it("caps quantity at 10 and coaching at 1", () => {
    expect(validateLine({ slug: "barbell-clips", qty: 99, colour: "Black" })?.qty).toBe(10);
    expect(validateLine({ slug: "one-on-one-coaching", qty: 5 })?.qty).toBe(1);
  });

  it("ignores a price sent by the browser", () => {
    const l = validateLine({ slug: "barbell-clips", qty: 1, colour: "Black", price: 0.01 });
    expect(priceCart([l!]).subtotalCents).toBe(2400);
  });

  it("cleans embroidery text", () => {
    expect(cleanText("amaan!! <script>")).toBe("AMAAN SCRIPT");
    const l = validateLine({ slug: "custom-lifting-straps", qty: 1, colour: "Black", text: "  rep<b>theory  " });
    expect(l?.text).toBe("REPBTHEORY");
  });
});
