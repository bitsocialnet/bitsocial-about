import { expect, test } from "@playwright/test";

test("an old comparison link lands beside the matching docs link", async ({ page }) => {
  for (const name of ["Nostr", "Bluesky", "Mastodon", "Farcaster", "Freenet"]) {
    await page.goto(`/?lang=en#${name.toLowerCase()}-comparison`);
    const link = page.getByRole("link", { name, exact: true }).and(page.locator(":target"));
    await expect(link).toHaveAttribute("href", /^https:\/\/docs\.bitsocial\.net\/comparisons\//);
    await expect(link).toBeInViewport();
  }

  // Lemmy is no longer named on the page, but links to its old table still reach the section.
  await page.goto("/?lang=en#lemmy-comparison");
  await expect(page.getByRole("link", { name: "Freenet", exact: true })).toBeInViewport();
});

test.describe("with touch input", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("the selected overview card scrolls into view in right-to-left languages", async ({
    page,
  }) => {
    await page.goto("/?lang=ar#decentralized");
    // The tabs are in the server markup; they respond once React has started this section.
    await expect(page.locator("section:has(#decentralized) details")).toHaveCount(0);
    await page.locator("#tab-blockchain").tap();
    const panel = page.locator("#panel-blockchain");
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    await expect
      .poll(() =>
        panel.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return Math.abs(bounds.x + bounds.width / 2 - window.innerWidth / 2);
        }),
      )
      .toBeLessThan(4);
  });
});
