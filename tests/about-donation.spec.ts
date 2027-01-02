import { expect, test } from "@playwright/test";

const address = "0x442A54b2AFEe1db441Df5aA825059d663c96AA6E";

test("the Donate button shows the donation address", async ({ page }) => {
  await page.goto("/about");
  const support = page.locator("#support");
  const donate = support.getByRole("button", { name: "Donate" });
  await expect(support.getByText(address)).toBeHidden();

  // The button only responds once React has hydrated the page.
  await expect(async () => {
    await donate.click();
    await expect(donate).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
  }).toPass();

  await expect(support.getByText(address)).toBeVisible();
  await expect(support.getByRole("link", { name: "View the Safe" })).toHaveAttribute(
    "href",
    `https://app.safe.global/home?safe=eth:${address}`,
  );
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the donation address is already visible", async ({ page }) => {
    await page.goto("/about");
    const support = page.locator("#support");
    await expect(support.getByText(address)).toBeVisible();
    await expect(support.getByRole("button", { name: "Donate" })).toBeHidden();
  });
});
