import type { Page } from "@playwright/test";

/** Skip the cookie banner (analytics declined) so it doesn't cover the page */
export async function declineCookies(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("rt-cookie-consent", JSON.stringify({ analytics: false, marketing: false, savedAt: new Date().toISOString() }));
  });
}

/** Never let tests hit the real Google Analytics */
export async function blockGoogle(page: Page) {
  await page.route(/googletagmanager\.com|google-analytics\.com/, (r) => r.abort());
}

/** Console errors that aren't ours (Vercel's analytics script only exists once deployed) */
export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|_vercel\/insights/.test(m.text())) errors.push(m.text());
  });
  return errors;
}
