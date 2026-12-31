import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("a shared phase opens on arrival and other phases expand independently", async ({ page }) => {
  await page.goto("/?lang=en#master-plan-phase-1");
  const plan = page.locator("section:has(#master-plan)");
  const firstLink = plan.locator('#master-plan-phase-1 a[href="https://5chan.app"]');
  await expect(firstLink).toBeVisible();
  await expect(plan.locator("summary")).toHaveCount(5);
  await expect(plan.locator("details[open]")).toHaveCount(1);

  const second = plan.locator("#master-plan-phase-2 summary");
  await second.focus();
  const top = await second.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await second.press("Enter");
  await expect(page).toHaveURL(/#master-plan-phase-2$/);
  await expect(firstLink).toBeVisible();
  await expect(plan.locator("details[open]")).toHaveCount(2);
  expect(
    await second.evaluate((el) => el.getBoundingClientRect().top + window.scrollY),
  ).toBeCloseTo(top, 0);

  await second.press("Space");
  await expect(page).toHaveURL(/#master-plan$/);
  await expect(firstLink).toBeVisible();
  await expect(plan.locator("details[open]")).toHaveCount(1);

  await page.goto("/?lang=en#master-plan-phase-5");
  await expect(plan.locator("#master-plan-phase-5 details")).toHaveAttribute("open", "");
  await expect(firstLink).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });

  test("each phase can still reveal its links on a phone", async ({ page }) => {
    await page.goto("/?lang=en#master-plan");
    const phases = page.locator("section:has(#master-plan) details");
    await expect(phases).toHaveCount(5);
    for (const phase of await phases.all()) {
      await phase.locator("summary").click();
      await expect(phase.getByRole("link").first()).toBeVisible();
      expect(await phase.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    }
  });
});

test("a link to a later phase brings it into the phone row", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=en#master-plan-phase-3");
  await expect(page.locator("#master-plan-phase-3 summary")).toBeInViewport({ ratio: 1 });
});
