import { describe, expect, it } from "vitest";
import { cleanInput, clientIp, EMAIL_RE, hasLink, rateLimit, sameOrigin, shortCode } from "@/lib/store";

const req = (headers: Record<string, string>, url = "https://rep-theory.vercel.app/api/reviews") =>
  new Request(url, { method: "POST", headers });

describe("sameOrigin (CSRF check)", () => {
  it("allows requests from our own site", () => {
    expect(sameOrigin(req({ origin: "https://rep-theory.vercel.app" }))).toBe(true);
  });
  it("blocks requests posted from another site", () => {
    expect(sameOrigin(req({ origin: "https://evil.example" }))).toBe(false);
  });
  it("blocks a garbage Origin header", () => {
    expect(sameOrigin(req({ origin: "not a url" }))).toBe(false);
  });
  it("allows requests with no Origin (same-origin GETs, server tools)", () => {
    expect(sameOrigin(req({}))).toBe(true);
  });
});

describe("cleanInput", () => {
  it("trims, collapses spaces and strips control characters", () => {
    expect(cleanInput("  hi\u0000   there\u0007 ", 50)).toBe("hi there");
  });
  it("limits blank lines and length", () => {
    expect(cleanInput("a\n\n\n\n\nb", 50)).toBe("a\n\nb");
    expect(cleanInput("x".repeat(100), 10)).toHaveLength(10);
  });
  it("returns an empty string for non-strings", () => {
    expect(cleanInput(42, 10)).toBe("");
    expect(cleanInput({ evil: true }, 10)).toBe("");
  });
});

describe("spam and format checks", () => {
  it.each(["https://spam.example", "visit www.cheap.biz", "buy at pills.ru", "go to deals.xyz"])(
    "flags a link: %s",
    (t) => expect(hasLink(t)).toBe(true),
  );
  it("doesn't flag normal reviews", () => {
    expect(hasLink("Great straps, held 200 kg. 10/10 would buy again.")).toBe(false);
  });
  it("validates emails", () => {
    expect(EMAIL_RE.test("ronnie@mylaurier.ca")).toBe(true);
    expect(EMAIL_RE.test("not-an-email")).toBe(false);
    expect(EMAIL_RE.test("a b@c.ca")).toBe(false);
  });
  it("makes short codes without look-alike characters", () => {
    for (let i = 0; i < 200; i++) expect(shortCode(8)).toMatch(/^[2-9A-HJ-NP-Z]{8}$/);
  });
  it("reads the visitor IP that Vercel forwards", () => {
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(clientIp(req({}))).toBe("unknown");
  });
});

describe("rateLimit (in-memory fallback)", () => {
  it("allows the limit, then blocks with a retry time", async () => {
    const id = `ip-${Math.random()}`;
    for (let i = 0; i < 3; i++) expect((await rateLimit("t", id, 3, 600)).ok).toBe(true);
    const blocked = await rateLimit("t", id, 3, 600);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
    expect(blocked.retryAfter).toBeLessThanOrEqual(600);
  });
  it("keeps separate allowances per feature and per visitor", async () => {
    const id = `ip-${Math.random()}`;
    for (let i = 0; i < 3; i++) await rateLimit("reviews-x", id, 3, 600);
    expect((await rateLimit("contact-x", id, 3, 600)).ok).toBe(true);
    expect((await rateLimit("reviews-x", `${id}-other`, 3, 600)).ok).toBe(true);
  });
});
