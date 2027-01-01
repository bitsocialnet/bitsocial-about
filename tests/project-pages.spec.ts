import { expect, test } from "@playwright/test";

test("translated launch labels fit beside verification badges on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/projects?category=apps&lang=ru");
  const launch = page.locator('.apps-js-results a[href="https://5chan.app"]');
  const label = launch.getByText("Открыть веб-приложение", { exact: true });
  await expect(label).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await label.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  expect(await launch.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(320);
});

test("the Apps category starts with the six apps in the homepage diagram", async ({ page }) => {
  await page.goto("/projects?category=apps&lang=en");
  const results = page.locator(".apps-js-results");
  await expect(results.getByRole("heading", { level: 3 })).toHaveText([
    "5chan",
    "Seedit",
    "WeTube",
    "Infinipedia",
    "People's Archive",
    "Bitsocial Forum",
    "bitbones",
    "GitCommons",
    "ModelSwarm",
  ]);

  await results.getByRole("link", { name: "WeTube", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "WeTube" })).toBeVisible();
  await expect(page.locator('main header a[href="https://wetube.me"]')).toBeVisible();
  await expect(page.locator('main header a[href="/projects?category=apps"]')).toBeVisible();
});

test("the flagship preview links to the projects in development", async ({ page }) => {
  await page.goto("/projects/bitsocial-app?lang=en");
  const header = page.locator("main header");
  await expect(header.getByRole("heading", { level: 1 })).toHaveText("Bitsocial");
  await expect(header.getByText(/simulated feed/)).toBeVisible();
  await expect(header.locator('a[href^="https://"]')).toHaveAttribute(
    "href",
    "https://github.com/bitsocialnet/bitsocial-app",
  );
  await expect(page.locator(".app-screenshots a")).toHaveCount(2);
  await header.getByRole("link", { name: "In development" }).click();
  await expect(page.locator(".apps-js-results h3")).toHaveText([
    "Bitsocial",
    "Bitsocial Algorithms",
    "Bitsocial Chat",
  ]);
});

test("the new tools and account client are discoverable by category", async ({ page }) => {
  await page.goto("/projects?category=tools&lang=en");
  const results = page.locator(".apps-js-results");
  for (const slug of [
    "bitsocial-react-hooks",
    "bitsocial-stats",
    "bso-resolver",
    "bitsocial-feed-provider",
    "lists",
  ]) {
    await expect(results.locator(`h3 a[href="/projects/${slug}"]`)).toBeVisible();
  }
  await page.goto("/projects?category=identity&lang=en");
  await expect(results.locator('h3 a[href="/projects/account-client"]')).toBeVisible();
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

  test("Forum is an experimental app with source and no public launch link", async ({ page }) => {
    await page.goto("/projects/bitsocial-forum?lang=en");
    const header = page.locator("main header");
    await expect(header.locator('a[href="/projects?category=apps"]')).toBeVisible();
    await expect(header.getByRole("link", { name: "Experimental" })).toBeVisible();
    await expect(header.locator('a[href^="https://"]')).toHaveAttribute(
      "href",
      "https://github.com/bitsocialnet/bitsocial-forum",
    );
  });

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
