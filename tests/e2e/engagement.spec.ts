import { expect, test } from "@playwright/test";
import { blockGoogle, declineCookies } from "./helpers";

test.beforeEach(async ({ page }) => {
  await declineCookies(page);
  await blockGoogle(page);
});

test.describe("live chat", () => {
  test("answers a quick question instantly", async ({ page }) => {
    await page.goto("/equipment/custom-lifting-straps");
    await page.getByRole("button", { name: "Chat with Rep Theory" }).click();
    const chat = page.locator("#rt-chat");
    await expect(chat).toBeVisible();
    await expect(chat).toContainText(/custom lifting straps/i); // page-aware greeting
    await chat.getByRole("button", { name: "Shipping" }).click();
    await expect(chat).toContainText(/3–5 business days/);
  });

  test("hands off to a person with a ticket number", async ({ page }) => {
    await page.route("**/api/contact", (r) =>
      r.fulfill({ status: 201, json: { ticket: "RT-MSG-TEST1", reply: "Thanks, Test. Your message is in (RT-MSG-TEST1)." } }),
    );
    await page.goto("/");
    await page.getByRole("button", { name: "Chat with Rep Theory" }).click();
    const chat = page.locator("#rt-chat");
    // "return" needs a human, so the bot opens the contact form with the question prefilled
    await chat.getByPlaceholder("Type a question…").fill("Can I return opened straps?");
    await chat.getByRole("button", { name: "Send", exact: true }).click();
    await chat.getByLabel("Name").fill("Test Customer");
    await chat.getByLabel("Email").fill("test@example.ca");
    await chat.getByRole("button", { name: /send message/i }).click();
    await expect(chat).toContainText("RT-MSG-TEST1");
  });

  test("closes with Escape", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Chat with Rep Theory" }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#rt-chat")).toBeHidden();
  });
});

test.describe("reviews", () => {
  test("validates, posts and shows a review", async ({ page }) => {
    await page.route("**/api/reviews?*", (r) =>
      r.fulfill({ json: { reviews: [], count: 0, average: 0, breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } } }),
    );
    await page.route("**/api/reviews", async (r) => {
      const b = r.request().postDataJSON();
      await r.fulfill({ status: 201, json: { review: { ...b, id: "t1", createdAt: new Date().toISOString() } } });
    });
    await page.goto("/equipment/custom-lifting-straps");
    const reviews = page.locator("#reviews");
    await reviews.scrollIntoViewIfNeeded();
    await expect(reviews).toContainText(/be the first to review/i);

    await reviews.getByRole("button", { name: "Write a review" }).click();
    await reviews.getByRole("button", { name: /post review/i }).click();
    await expect(reviews.locator("[aria-invalid=true]").first()).toBeVisible(); // blocked until filled in

    await reviews.locator("label:has(input[type=radio])").nth(4).click(); // 5 stars
    await reviews.getByLabel(/name/i).first().fill("Ronnie");
    await reviews.getByPlaceholder(/grip finally/i).fill("Grip never quits");
    await reviews.getByPlaceholder(/how did it feel/i).fill("Held up through heavy deadlifts all week.");
    await reviews.getByRole("button", { name: /post review/i }).click();

    await expect(reviews).toContainText(/your review is live/i);
    await expect(reviews).toContainText("Grip never quits");
    await expect(reviews).toContainText(/5\.0/);
  });

  test("tells visitors when reviews are offline", async ({ page }) => {
    await page.route("**/api/reviews?*", (r) => r.fulfill({ status: 503, json: { error: "Reviews aren't connected yet." } }));
    await page.goto("/equipment/custom-lifting-straps");
    await expect(page.locator("#reviews")).toContainText(/connected yet|offline|try again/i);
  });
});

test("contact form shows an instant auto-reply", async ({ page }) => {
  await page.route("**/api/contact", (r) =>
    r.fulfill({ status: 201, json: { ticket: "RT-MSG-ABCDE", reply: "Thanks, Harsh. Your message is in (RT-MSG-ABCDE)." } }),
  );
  await page.goto("/contact");
  const main = page.locator("main");
  await main.getByLabel("Name").fill("Harsh Koli");
  await main.getByLabel("Email").fill("harsh@example.ca");
  await main.getByLabel("Topic").selectOption("Sizing");
  await main.getByLabel("Message").fill("Do the straps come in a wider width?");
  await main.getByRole("button", { name: /send message/i }).click();
  await expect(main).toContainText("Message received · RT-MSG-ABCDE");
});
