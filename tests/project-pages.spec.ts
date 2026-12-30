import { expect, test } from "@playwright/test";

test("the Apps category includes the new and promoted projects", async ({ page }) => {
  await page.goto("/projects?category=apps&lang=en");
  const results = page.locator(".apps-js-results");
  for (const project of ["People's Archive", "WeTube", "Infinipedia", "GitCommons"]) {
    await expect(results.getByRole("heading", { name: project, exact: true })).toBeVisible();
  }

  await results.getByRole("link", { name: "WeTube", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "WeTube" })).toBeVisible();
  await expect(page.locator('main header a[href="https://wetube.me"]')).toBeVisible();
  await expect(page.locator('main header a[href="/projects?category=apps"]')).toBeVisible();
});

test("project pages show full-size screenshot links and keep each action once", async ({
  page,
}) => {
  await page.goto("/projects/5chan?lang=en");
  const screenshot = page.locator(".app-screenshots img").first();
  await expect(screenshot).toBeVisible();
  await expect
    .poll(() => screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(page.locator(".app-screenshots a").first()).toHaveAttribute(
    "href",
    "/assets/projects/5chan/catalog.webp",
  );
  await expect(
    page.locator('main header a[href="https://github.com/bitsocialnet/5chan"]'),
  ).toBeVisible();
  await expect(page.locator('main a[href="https://5chan.app"]')).toHaveCount(1);
  await expect(page.locator('main a[href*="variant=windows"]')).toBeVisible();

  await page.locator('article a[href="/projects/seedit"]').click();
  await expect(page.getByRole("heading", { level: 1, name: "Seedit" })).toBeVisible();
  await expect(page.locator(".app-screenshots img").first()).toHaveAttribute(
    "src",
    "/assets/projects/seedit/modern.webp",
  );
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });

  test("a project with no release keeps its gallery and source link", async ({ page }) => {
    await page.goto("/projects/peoples-archive?lang=en");
    await expect(page.getByRole("heading", { level: 1, name: "People's Archive" })).toBeVisible();
    await expect(page.locator(".app-screenshots a")).toHaveCount(4);
    await expect(
      page.locator('main header a[href="https://github.com/bitsocialnet/peoples-archive"]'),
    ).toBeVisible();
    await expect(page.locator('main header a[href^="https://"]')).toHaveCount(1);
  });
});
