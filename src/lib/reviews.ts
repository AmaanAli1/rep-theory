/** Shared review types and helpers (browser + server) */
export type Review = {
  id: string;
  slug: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  createdAt: string; // ISO
};

export type ReviewSummary = {
  reviews: Review[];
  count: number;
  average: number; // 0 when there are none
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
};

export const REVIEW_LIMITS = { name: 40, title: 80, body: 800, minBody: 15 };

export function summarize(reviews: Review[]): ReviewSummary {
  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as ReviewSummary["breakdown"];
  for (const r of reviews) breakdown[r.rating]++;
  const count = reviews.length;
  const average = count
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
    : 0;
  return { reviews, count, average, breakdown };
}
