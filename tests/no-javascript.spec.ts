import { expect, test } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 460 } });

  test("selects and reads a localized comparison with native controls", async ({ page }) => {
    await page.goto("/?lang=it&theme=dark#decentralized");
    const select = page.locator("select[name=compare]");
    await expect(select.locator("option")).toHaveCount(8);
    await select.selectOption("bluesky");
    await page.locator('form[action="/#deep-comparison-result"] button[type=submit]').click();
    await expect(page).toHaveURL(/lang=it&theme=dark&compare=bluesky#deep-comparison-result$/);
    await expect(page.locator("html")).toHaveClass("dark");
    const result = page.locator("#deep-comparison-result");
    await expect(result.getByRole("heading", { level: 3 })).toContainText("Bluesky");
    await result.locator("details summary").first().click();
    await expect(result.locator("details").first()).toHaveAttribute("open", "");
    await page.goBack();
    await expect(select).toBeVisible();

    await page.goto("/?theme=dark#mastodon-comparison");
    await page.locator("#mastodon-comparison a").press("Enter");
    await expect(result.getByRole("heading", { level: 3 })).toContainText("Mastodon");
    await expect(page).toHaveURL(/theme=dark&compare=mastodon#deep-comparison-result$/);
    await expect(
      page.locator('a[href$="/comparisons/activitypub/#identity-belongs-to-a-domain"]'),
    ).toHaveCount(1);
    await page.goto("/?theme=dark#lemmy-comparison");
    await page.locator("#lemmy-comparison a").press("Enter");
    await expect(result.getByRole("heading", { level: 3 })).toContainText("Lemmy");
    await expect(
      page.locator('a[href$="/comparisons/activitypub/#where-a-community-lives"]'),
    ).toHaveCount(1);
    await expect(result.locator("details")).toHaveCount(8);
    await expect(page).toHaveURL(/theme=dark&compare=lemmy#deep-comparison-result$/);
    await expect(page.locator("html")).toHaveClass("dark");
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
        await expect(network.getByRole("definition")).toHaveCount(2);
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

test("keeps a native comparison choice when delayed JavaScript loads", async ({ page }) => {
  let allowScripts!: () => void;
  const scriptsReady = new Promise<void>((resolve) => {
    allowScripts = resolve;
  });
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") await scriptsReady;
    await route.continue();
  });

  try {
    await page.goto("/#decentralized", { waitUntil: "commit" });
    const select = page.locator("select[name=compare]");
    await expect(select).toHaveValue("nostr");
    await select.selectOption("bluesky");
  } finally {
    allowScripts();
  }

  const comparison = page.locator("form").filter({
    has: page.locator("button#sanctuary-deep-comparison-service"),
  });
  await expect(comparison.getByRole("combobox")).toContainText("Bluesky");
  await comparison.locator('button[type="submit"]').click();
  await expect(page.getByRole("dialog", { name: /Bluesky/ })).toBeVisible();
});
