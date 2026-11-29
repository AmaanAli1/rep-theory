import { expect, test } from "@playwright/test";
import { blockGoogle } from "./helpers";

test("sends security headers on every page", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["strict-transport-security"]).toMatch(/max-age=\d+; includeSubDomains; preload/);
  expect(h["content-security-policy"]).toContain("default-src 'self'");
  expect(h["content-security-policy"]).toMatch(/frame-ancestors 'none'|frame-ancestors 'self'/);
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["cross-origin-opener-policy"]).toBe("same-origin");
  expect(h["referrer-policy"]).toBeTruthy();
});

for (const path of ["/api/reviews", "/api/contact", "/api/checkout"]) {
  test(`${path} rejects posts from other websites`, async ({ request }) => {
    const res = await request.post(path, { headers: { origin: "https://evil.example" }, data: {} });
    expect(res.status()).toBe(403);
  });
}

test("Google Analytics only loads after the visitor accepts", async ({ page }) => {
  await blockGoogle(page);
  await page.goto("/");
  const gaScript = page.locator('script[src*="googletagmanager.com/gtag/js"]');
  await expect(page.getByRole("region", { name: "Cookie choices" })).toBeVisible();
  await expect(gaScript).toHaveCount(0);

  await page.getByRole("button", { name: /accept all/i }).click();
  await expect(gaScript).toHaveCount(1);
});

test("rejecting cookies keeps analytics off after reload", async ({ page }) => {
  await blockGoogle(page);
  await page.goto("/");
  await page.getByRole("button", { name: /reject all/i }).click();
  await page.reload();
  await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(0);
});

test("sustainability page links to the three real suppliers", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("rt-cookie-consent", JSON.stringify({ analytics: false, marketing: false, savedAt: "x" })));
  await page.goto("/sustainability");
  for (const host of ["noissue.co", "ecoenclose.com", "organiccottonplus.com"]) {
    const link = page.locator(`a[href*="${host}"]`).first();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("rel", /noopener/);
  }
});
