import { allProducts, getProduct, type Product } from "@/data/catalog";

/** Shown before we know anything about the visitor */
export const TEAM_PICKS = ["custom-lifting-straps", "hypertrophy-program", "neutral-grip-lat-bar"];

export type Rec = { product: Product; because?: string };

/**
 * Scores every product against what this visitor has viewed:
 * +3 if a viewed product lists it as related (recent views count more),
 * +1 if it's in the same category as a viewed product,
 * skipping what they've already viewed or put in the cart.
 * `viewed` is newest first.
 */
export function recommend(viewed: string[], exclude: Set<string>, count: number): Rec[] {
  const scores = new Map<string, { score: number; because?: string }>();
  viewed.forEach((slug, rank) => {
    const found = getProduct(slug);
    if (!found) return;
    const weight = 1 / (rank + 1);
    for (const rel of found.product.related ?? []) {
      const cur = scores.get(rel) ?? { score: 0 };
      cur.score += 3 * weight;
      cur.because ??= found.product.name;
      scores.set(rel, cur);
    }
    for (const p of found.category.products) {
      const cur = scores.get(p.slug) ?? { score: 0 };
      cur.score += 1 * weight;
      cur.because ??= found.product.name;
      scores.set(p.slug, cur);
    }
  });
  return [...scores.entries()]
    .filter(([slug]) => !exclude.has(slug) && getProduct(slug))
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, count)
    .map(([slug, v]) => ({ product: getProduct(slug)!.product, because: v.because }));
}

/**
 * What the "Recommended" section shows: personal picks when there's
 * history, otherwise team picks, then the rest of the catalogue.
 */
export function pickRecommendations({
  viewed,
  cartSlugs,
  current,
  count = 3,
}: {
  viewed: string[];
  cartSlugs: string[];
  current?: string;
  count?: number;
}): { items: Rec[]; personal: boolean } {
  const exclude = new Set<string>([...(current ? [current] : []), ...viewed, ...cartSlugs]);
  const history = viewed.filter((s) => s !== current);
  const personal = history.length ? recommend(history, exclude, count) : [];
  if (personal.length) return { items: personal, personal: true };

  const fallback = TEAM_PICKS.filter((s) => !exclude.has(s))
    .concat(allProducts.map((x) => x.product.slug).filter((s) => !exclude.has(s) && !TEAM_PICKS.includes(s)))
    .slice(0, count)
    .map((slug) => ({ product: getProduct(slug)!.product }));
  return { items: fallback, personal: false };
}
