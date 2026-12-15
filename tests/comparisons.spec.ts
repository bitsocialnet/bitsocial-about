import { expect, test } from "@playwright/test";

test("each comparison opens with its key difference and exposes the evidence", async ({ page }) => {
  for (const [name, first] of Object.entries({
    Nostr: "Reader-to-reader sharing",
    Bluesky: "Hosting",
    Mastodon: "Hosting",
    Lemmy: "Moving your community",
    Farcaster: "Posting costs",
    Lens: "Posting costs",
    DeSo: "Posting costs",
    Steemit: "Posting costs",
  })) {
    await page.goto(`/?lang=en#${name.toLowerCase()}-comparison`);
    const dialog = page.getByRole("dialog", { name: name + " vs Bitsocial", exact: true });
    const table = dialog.getByRole("table");
    const topics = table.getByRole("rowheader");
    await expect(topics).toHaveCount(8);
    await expect(topics.first()).toContainText(first);
    await expect(topics.last()).toContainText("The tradeoff");
    await expect(table.getByRole("link")).toHaveCount(0);
    await topics.first().getByRole("button").click();
    await expect(table.getByRole("link").nth(1)).toBeVisible();
    const homeHosting = table.getByText(/A home computer can host a small community/);
    if (first === "Hosting") await expect(homeHosting).toBeVisible();
    else await expect(homeHosting).toHaveCount(0);
    await topics.first().getByRole("button").click();
    await expect(table.getByRole("link")).toHaveCount(0);
  }
});

test("marks follow the claim on both sides of the Nostr table", async ({ page }) => {
  await page.goto("/?lang=en#nostr-comparison");
  const table = page.getByRole("dialog").getByRole("table");
  const claims = (topic: string) =>
    table.getByRole("row").filter({ hasText: topic }).getByRole("cell");
  await expect(claims("Reader-to-reader sharing").first()).toHaveAccessibleName(
    "Limitation Relays deliver posts",
  );
  await expect(claims("Reader-to-reader sharing").last()).toHaveAccessibleName(
    "Advantage Readers can help deliver posts",
  );
  await expect(claims("Moving your community").first()).toHaveAccessibleName(/^Neutral /);
  await expect(claims("Account ownership").first()).toHaveAccessibleName(/^Advantage /);
  await expect(claims("Account ownership").last()).toHaveAccessibleName(/^Advantage /);
  await expect(claims("The tradeoff").last()).toHaveAccessibleName(/^Neutral /);
});

test.describe("with touch input", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("mobile comparisons keep sources and the selected service", async ({ page }) => {
    await page.goto("/?lang=en#lemmy-comparison");
    const dialog = page.getByRole("dialog", { name: "Lemmy vs Bitsocial" });
    await expect(dialog.getByRole("heading", { name: "Moving your community" })).toBeInViewport();
    await dialog.getByRole("button", { name: /Learn more.*Moving your community/ }).tap();
    await expect(dialog.getByRole("link", { name: "Lemmy Federation" })).toBeVisible();
    await dialog.getByRole("button", { name: "Close deep comparison" }).click();
    await expect(page.locator("#sanctuary-deep-comparison-service")).toContainText("Lemmy");
    await expect(page).toHaveURL(/#decentralized$/);
  });

  test("the selected overview card scrolls into view in right-to-left languages", async ({
    page,
  }) => {
    await page.goto("/?lang=ar#decentralized");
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
