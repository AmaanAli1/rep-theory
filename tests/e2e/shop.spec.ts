import { expect, test } from "@playwright/test";
import { blockGoogle, declineCookies } from "./helpers";

test.beforeEach(async ({ page }) => {
  await declineCookies(page);
  await blockGoogle(page);
});

test("add gear to the cart and see the right total", async ({ page }) => {
  await page.goto("/equipment/neutral-grip-lat-bar");
  await page.getByRole("button", { name: /add to cart/i }).click();
  await expect(page.getByRole("button", { name: /✓ added/i })).toBeVisible();

  await page.goto("/cart");
  await expect(page.getByText("Neutral-Grip Lat Bar").first()).toBeVisible();
  // $65 + $9.99 shipping (under $75) = $74.99, + 13% HST ($9.75) = $84.74
  await expect(page.getByText("$9.99").first()).toBeVisible();
  await expect(page.getByText("$84.74").first()).toBeVisible();
});

test("brand-new visitors see team picks; after browsing they get personal picks", async ({ page }) => {
  await page.goto("/");
  const recs = page.locator('section[aria-labelledby="recommended-title"]');
  await recs.scrollIntoViewIfNeeded();
  await expect(recs.getByRole("heading", { name: /most popular with our team/i })).toBeVisible();

  await page.goto("/equipment/neutral-grip-lat-bar");
  await page.goto("/");
  await recs.scrollIntoViewIfNeeded();
  await expect(recs.getByRole("heading", { name: /recommended for you/i })).toBeVisible();
  await expect(recs.getByText(/because you viewed neutral-grip lat bar/i)).toBeVisible();
  // never recommends what you just looked at
  await expect(recs.getByRole("link", { name: /neutral-grip lat bar/i })).toHaveCount(0);

  await recs.getByRole("button", { name: /clear my history/i }).click();
  await expect(recs.getByRole("heading", { name: /most popular with our team/i })).toBeVisible();
});
