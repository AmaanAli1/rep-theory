import { describe, expect, it } from "vitest";
import { pickRecommendations, recommend, TEAM_PICKS } from "@/lib/recommend";

const slugs = (items: { product: { slug: string } }[]) => items.map((i) => i.product.slug);

describe("recommend", () => {
  it("ranks items related to what was viewed first", () => {
    const out = recommend(["neutral-grip-lat-bar"], new Set(["neutral-grip-lat-bar"]), 3);
    // the lat bar lists these three as related
    expect(slugs(out)).toEqual(["custom-tricep-rope", "custom-lifting-straps", "figure-8-straps"]);
    expect(out[0].because).toBe("Neutral-Grip Lat Bar");
  });

  it("ranks an item related to two viewed products above one related to only one", () => {
    const out = recommend(["hypertrophy-program", "barbell-clips"], new Set(["hypertrophy-program", "barbell-clips"]), 1);
    // wrist wraps are related to both the program and the clips
    expect(slugs(out)).toEqual(["wrist-wraps"]);
  });

  it("weights the most recent view highest", () => {
    const exclude = new Set(["hypertrophy-program", "barbell-clips", "wrist-wraps"]);
    const programFirst = recommend(["hypertrophy-program", "barbell-clips"], exclude, 1);
    const clipsFirst = recommend(["barbell-clips", "hypertrophy-program"], exclude, 1);
    expect(slugs(programFirst)).toEqual(["one-on-one-coaching"]);
    expect(slugs(clipsFirst)).not.toEqual(["one-on-one-coaching"]);
    expect(clipsFirst[0].because).toBe("Barbell Clips");
  });

  it("ignores unknown slugs from old browser history", () => {
    expect(recommend(["deleted-product"], new Set(), 3)).toEqual([]);
  });
});

describe("pickRecommendations", () => {
  it("shows team picks to a brand-new visitor", () => {
    const { items, personal } = pickRecommendations({ viewed: [], cartSlugs: [] });
    expect(personal).toBe(false);
    expect(slugs(items)).toEqual(TEAM_PICKS);
  });

  it("never recommends the current page, viewed items or cart items", () => {
    const viewed = ["custom-lifting-straps", "wrist-wraps"];
    const { items, personal } = pickRecommendations({
      viewed,
      cartSlugs: ["barbell-clips"],
      current: "figure-8-straps",
      count: 5,
    });
    expect(personal).toBe(true);
    const out = slugs(items);
    for (const s of [...viewed, "barbell-clips", "figure-8-straps"]) expect(out).not.toContain(s);
  });

  it("falls back to team picks minus what's in the cart", () => {
    const { items } = pickRecommendations({ viewed: [], cartSlugs: ["custom-lifting-straps"] });
    expect(slugs(items)).not.toContain("custom-lifting-straps");
    expect(items).toHaveLength(3);
  });
});
