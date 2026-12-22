import { expect, test } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 460 } });

  test("lands an old comparison link on the docs page that replaced it", async ({ page }) => {
    for (const { anchor, path } of [
      { anchor: "nostr-comparison", path: "/comparisons/nostr/" },
      {
        anchor: "mastodon-comparison",
        path: "/comparisons/activitypub/#identity-belongs-to-a-domain",
      },
      { anchor: "lemmy-comparison", path: "/comparisons/activitypub/#where-a-community-lives" },
    ]) {
      await page.goto(`/?lang=it&theme=dark#${anchor}`);
      const link = page.locator(`a#${anchor}`);
      await expect(link).toHaveAttribute("href", `https://docs.bitsocial.net${path}`);
      await expect(link).toBeInViewport();
    }
  });

  test("shows who can turn a community off on every network without scrolling sideways", async ({
    page,
  }) => {
    for (const { lang, width } of [
      { lang: "en", width: 1440 },
      { lang: "de", width: 320 },
      { lang: "ar", width: 375 },
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}#decentralized`);
      const networks = page.locator("[data-network]");
      await expect(networks).toHaveCount(5);
      for (const network of await networks.all()) {
        await expect(network.getByRole("img")).toHaveAccessibleName(/\S/);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });

  test("scrolls to the last language in short desktop and mobile viewports", async ({ page }) => {
    await page.goto("/?lang=en&theme=dark");
    await page.locator(".nojs-language-menu summary").click();
    const panel = page.locator(".nojs-language-panel");
    await expect(panel).toHaveCSS("background-color", /^rgb\(/);
    const lastLanguage = panel.locator("a").last();
    await expect(lastLanguage).not.toBeInViewport();
    await lastLanguage.focus();
    await expect(lastLanguage).toBeInViewport();
    await panel.locator('a[lang="ar"]').click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await page.setViewportSize({ width: 390, height: 460 });
    const measurement = page.locator('.topbar-nojs [aria-hidden="true"] > .topbar-desktop-nav');
    await expect
      .poll(() => measurement.evaluate((nav) => nav.getBoundingClientRect().width))
      .toBeGreaterThan(0);
    await page.locator(".nojs-mobile-menu summary").click();
    const lastMobileLanguage = page.locator(".nojs-mobile-panel a[lang]").last();
    await lastMobileLanguage.focus();
    await expect(lastMobileLanguage).toBeInViewport();
    const language = await lastMobileLanguage.getAttribute("lang");
    await lastMobileLanguage.click();
    await expect(page.locator("html")).toHaveAttribute("lang", language!);
  });
});
