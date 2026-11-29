import { beforeEach, describe, expect, it, vi } from "vitest";

/** A tiny in-memory stand-in for Upstash Redis (just the calls our routes use) */
class FakeRedis {
  lists = new Map<string, unknown[]>();
  kv = new Map<string, { value: unknown; ex?: number }>();
  async lpush(key: string, ...vals: unknown[]) {
    const l = this.lists.get(key) ?? [];
    l.unshift(...vals.reverse());
    this.lists.set(key, l);
    return l.length;
  }
  async ltrim(key: string, start: number, stop: number) {
    this.lists.set(key, (this.lists.get(key) ?? []).slice(start, stop + 1));
    return "OK";
  }
  async lrange<T>(key: string, start: number, stop: number) {
    return (this.lists.get(key) ?? []).slice(start, stop + 1) as T[];
  }
  async set(key: string, value: unknown, opts?: { ex?: number }) {
    this.kv.set(key, { value, ex: opts?.ex });
    return "OK";
  }
}

const state: { redis: FakeRedis | null } = { redis: null };

vi.mock("@/lib/store", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/store")>();
  return { ...real, getRedis: () => state.redis };
});

const reviews = await import("@/app/api/reviews/route");
const contact = await import("@/app/api/contact/route");

const SITE = "https://rep-theory.vercel.app";
let ipCounter = 0;
function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new Request(`${SITE}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: SITE, "x-forwarded-for": `10.0.0.${++ipCounter}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const goodReview = {
  slug: "custom-lifting-straps",
  name: "Ronnie",
  rating: 5,
  title: "Grip never quits",
  body: "Held up through heavy deadlifts all week.",
};
const goodMessage = { name: "Harsh Koli", email: "harsh@example.ca", topic: "Sizing", message: "Do the straps come wider?" };

beforeEach(() => {
  state.redis = new FakeRedis();
});

describe("POST /api/reviews", () => {
  it("saves a valid review and returns it", async () => {
    const res = await reviews.POST(post("/api/reviews", goodReview));
    expect(res.status).toBe(201);
    const { review } = await res.json();
    expect(review).toMatchObject({ slug: "custom-lifting-straps", rating: 5, name: "Ronnie" });
    expect(state.redis!.lists.get("reviews:custom-lifting-straps")).toHaveLength(1);
  });

  it("shows up in GET with an updated summary", async () => {
    await reviews.POST(post("/api/reviews", goodReview));
    await reviews.POST(post("/api/reviews", { ...goodReview, rating: 4 }));
    const res = await reviews.GET(new Request(`${SITE}/api/reviews?slug=custom-lifting-straps`));
    const data = await res.json();
    expect(data).toMatchObject({ count: 2, average: 4.5 });
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects posts from another website (CSRF)", async () => {
    const res = await reviews.POST(post("/api/reviews", goodReview, { origin: "https://evil.example" }));
    expect(res.status).toBe(403);
  });

  it("returns field errors for bad input", async () => {
    const res = await reviews.POST(post("/api/reviews", { slug: "custom-lifting-straps", name: "R", rating: 9, title: "", body: "short" }));
    expect(res.status).toBe(422);
    const { errors } = await res.json();
    expect(Object.keys(errors).sort()).toEqual(["body", "name", "rating", "title"]);
  });

  it("rejects link spam", async () => {
    const res = await reviews.POST(post("/api/reviews", { ...goodReview, body: "Great deals at https://spam.example now" }));
    expect(res.status).toBe(422);
  });

  it("silently drops bots that fill the honeypot", async () => {
    const res = await reviews.POST(post("/api/reviews", { ...goodReview, website: "http://bot" }));
    expect(res.status).toBe(201);
    expect(state.redis!.lists.size).toBe(0);
  });

  it("404s for a product that doesn't exist", async () => {
    expect((await reviews.POST(post("/api/reviews", { ...goodReview, slug: "nope" }))).status).toBe(404);
    expect((await reviews.GET(new Request(`${SITE}/api/reviews?slug=nope`))).status).toBe(404);
  });

  it("rate-limits a visitor after 3 reviews in 10 minutes", async () => {
    const ip = { "x-forwarded-for": "203.0.113.7" };
    for (let i = 0; i < 3; i++) expect((await reviews.POST(post("/api/reviews", goodReview, ip))).status).toBe(201);
    const res = await reviews.POST(post("/api/reviews", goodReview, ip));
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("says it's offline (503) when the database isn't connected", async () => {
    state.redis = null;
    expect((await reviews.POST(post("/api/reviews", goodReview))).status).toBe(503);
  });

  it("rejects a body that isn't JSON", async () => {
    expect((await reviews.POST(post("/api/reviews", "{oops"))).status).toBe(400);
  });
});

describe("POST /api/contact", () => {
  it("stores the message for 90 days and returns a ticket + auto-reply", async () => {
    const res = await contact.POST(post("/api/contact", goodMessage));
    expect(res.status).toBe(201);
    const { ticket, reply } = await res.json();
    expect(ticket).toMatch(/^RT-MSG-[2-9A-HJ-NP-Z]{5}$/);
    expect(reply).toContain("Harsh");
    expect(reply).toContain(ticket);
    const saved = state.redis!.kv.get(`contact:${ticket}`);
    expect(saved?.ex).toBe(90 * 86400);
    expect(state.redis!.lists.get("contact:inbox")).toEqual([ticket]);
  });

  it("tailors the auto-reply to the topic", async () => {
    const coaching = await (await contact.POST(post("/api/contact", { ...goodMessage, topic: "Coaching" }))).json();
    expect(coaching.reply).toMatch(/coach will reply/i);
  });

  it("treats an unknown topic as Other instead of failing", async () => {
    const res = await contact.POST(post("/api/contact", { ...goodMessage, topic: "<script>" }));
    expect(res.status).toBe(201);
  });

  it("validates name, email and message", async () => {
    const res = await contact.POST(post("/api/contact", { name: "", email: "nope", message: "hi" }));
    expect(res.status).toBe(422);
    expect(Object.keys((await res.json()).errors).sort()).toEqual(["email", "message", "name"]);
  });

  it("rejects cross-site posts and honeypot bots", async () => {
    expect((await contact.POST(post("/api/contact", goodMessage, { origin: "https://evil.example" }))).status).toBe(403);
    const bot = await contact.POST(post("/api/contact", { ...goodMessage, website: "x" }));
    expect(bot.status).toBe(201);
    expect(state.redis!.kv.size).toBe(0);
  });

  it("points to email when the database is offline", async () => {
    state.redis = null;
    const res = await contact.POST(post("/api/contact", goodMessage));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/@/);
  });
});
