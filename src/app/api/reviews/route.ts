import { NextResponse } from "next/server";
import { getProduct } from "@/data/catalog";
import {
  cleanInput,
  clientIp,
  getRedis,
  hasLink,
  rateLimit,
  sameOrigin,
  shortCode,
} from "@/lib/store";
import { REVIEW_LIMITS, summarize, type Review } from "@/lib/reviews";

export const runtime = "nodejs";

const MAX_STORED = 200;
const key = (slug: string) => `reviews:${slug}`;

const offline = () =>
  NextResponse.json(
    { error: "Reviews aren't connected yet. Please try again later." },
    { status: 503 },
  );

/** GET /api/reviews?slug=custom-lifting-straps → summary + newest first */
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!getProduct(slug)) {
    return NextResponse.json({ error: "Unknown product" }, { status: 404 });
  }
  const redis = getRedis();
  if (!redis) return offline();

  const raw = await redis.lrange<Review>(key(slug), 0, MAX_STORED - 1);
  return NextResponse.json(summarize(raw), {
    headers: { "Cache-Control": "no-store" },
  });
}

/** POST /api/reviews { slug, name, rating, title, body, website } */
export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: real people never see or fill this field
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const slug = cleanInput(body.slug, 60);
  if (!getProduct(slug)) {
    return NextResponse.json({ error: "Unknown product" }, { status: 404 });
  }

  const name = cleanInput(body.name, REVIEW_LIMITS.name);
  const title = cleanInput(body.title, REVIEW_LIMITS.title);
  const text = cleanInput(body.body, REVIEW_LIMITS.body);
  const rating = Number(body.rating);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Add your first name (or initials).";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    errors.rating = "Pick a rating from 1 to 5 stars.";
  if (title.length < 3) errors.title = "Add a short headline.";
  if (text.length < REVIEW_LIMITS.minBody)
    errors.body = `Tell us a bit more (at least ${REVIEW_LIMITS.minBody} characters).`;
  if (hasLink(`${title} ${text} ${name}`))
    errors.body = "Links aren't allowed in reviews.";
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Check the highlighted fields", errors }, { status: 422 });
  }

  const redis = getRedis();
  if (!redis) return offline();

  // 3 reviews per visitor every 10 minutes, across all products
  const limit = await rateLimit("reviews", clientIp(req), 3, 600);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `You've posted a few reviews already. Try again in ${Math.ceil(limit.retryAfter / 60)} min.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const review: Review = {
    id: shortCode(8),
    slug,
    name,
    rating: rating as Review["rating"],
    title,
    body: text,
    createdAt: new Date().toISOString(),
  };
  await redis.lpush(key(slug), review);
  await redis.ltrim(key(slug), 0, MAX_STORED - 1);

  return NextResponse.json({ review }, { status: 201 });
}
