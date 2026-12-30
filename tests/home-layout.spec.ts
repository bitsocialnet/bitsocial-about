import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("translated FAQ destinations fit on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/?lang=ru");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  const nav = page.locator('[aria-labelledby="faq-title"] nav');
  await nav.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  expect(await nav.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
