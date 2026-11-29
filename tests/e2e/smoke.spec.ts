import { expect, test } from "@playwright/test";
import { blockGoogle, collectErrors, declineCookies } from "./helpers";

const PAGES = [
  "/",
  "/equipment",
  "/equipment/custom-lifting-straps",
  "/programs",
  "/programs/hypertrophy-program",
  "/cart",
  "/blog",
  "/about",
  "/contact",
  "/sustainability",
  "/privacy",
];

test.describe("every page loads cleanly @mobile", () => {
  for (const path of PAGES) {
    test(path, async ({ page }) => {
      await declineCookies(page);
      await blockGoogle(page);
      const errors = collectErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      // nothing wider than the screen (no sideways scrolling on phones)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }
});

test("unknown pages return 404", async ({ page }) => {
  const res = await page.goto("/equipment/does-not-exist");
  expect(res?.status()).toBe(404);
});

test("sitemap lists the new A3 pages", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/sustainability");
  expect(xml).toContain("/contact");
});
