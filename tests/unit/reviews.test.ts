import { describe, expect, it } from "vitest";
import { summarize, type Review } from "@/lib/reviews";

const r = (rating: Review["rating"]): Review => ({
  id: String(Math.random()),
  slug: "custom-lifting-straps",
  name: "Test",
  rating,
  title: "Title",
  body: "A long enough body",
  createdAt: new Date().toISOString(),
});

describe("summarize", () => {
  it("handles no reviews", () => {
    const s = summarize([]);
    expect(s).toMatchObject({ count: 0, average: 0 });
    expect(Object.values(s.breakdown).every((n) => n === 0)).toBe(true);
  });
  it("averages to one decimal and counts each star", () => {
    const s = summarize([r(5), r(4), r(4)]);
    expect(s.count).toBe(3);
    expect(s.average).toBe(4.3);
    expect(s.breakdown).toEqual({ 1: 0, 2: 0, 3: 0, 4: 2, 5: 1 });
  });
});
