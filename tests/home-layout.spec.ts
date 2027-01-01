import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("FAQ arrows align in one column and center on the first line of each destination", async ({
  page,
}) => {
  for (const [lang, width] of [
    ["en", 1440],
    ["ar", 768],
    ["ru", 320],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/?lang=${lang}`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    const nav = page.locator('[aria-labelledby="faq-title"] nav');
    await nav.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    expect(await nav.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    const rows = await nav.locator("a").evaluateAll((links) =>
      links.map((link) => {
        const icon = link.querySelector("svg")!;
        const label = icon.parentElement!.lastElementChild!;
        const arrow = icon.getBoundingClientRect();
        const text = label.getBoundingClientRect();
        const firstLine = text.top + parseFloat(getComputedStyle(label).lineHeight) / 2;
        return {
          x: arrow.left,
          start: document.dir === "rtl" ? text.right : text.left,
          offset: Math.abs(arrow.top + arrow.height / 2 - firstLine),
        };
      }),
    );
    expect(rows.length).toBeGreaterThan(1);
    for (const row of rows) {
      expect(Math.abs(row.x - rows[0].x)).toBeLessThanOrEqual(1);
      expect(Math.abs(row.start - rows[0].start)).toBeLessThanOrEqual(1);
      expect(row.offset).toBeLessThanOrEqual(1);
    }
  }
});

test("expanding one card keeps neighboring Read more controls aligned", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1000 });
  await page.goto("/?lang=de");
  await expect(page.locator(".topbar-nojs")).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  for (const id of ["browser-peer", "economics"]) {
    const cards = page.locator(`[aria-labelledby="${id}-title"] article`);
    const controls = cards.locator("summary");
    const positions = () =>
      controls.evaluateAll((items) =>
        items.map((item) =>
          Math.round(
            item.getBoundingClientRect().top - item.closest("article")!.getBoundingClientRect().top,
          ),
        ),
      );
    const before = await positions();
    expect(new Set(before).size).toBe(1);
    await controls.first().click();
    await expect(cards.first().locator("details")).toHaveAttribute("open", "");
    expect(await positions()).toEqual(before);
  }
});

test("long privacy titles and footer links stay inside the phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const lang of ["de", "ru"]) {
    await page.goto(`/privacy?lang=${lang}`);
    await page.evaluate(() => document.fonts.ready);
    for (const element of [page.locator("main h1"), page.locator("footer")]) {
      expect(await element.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
        1,
      );
    }
  }
});

test("the whole card previews the solution but only its button navigates", async ({ page }) => {
  await page.goto("/?lang=en#problem");
  const card = page.locator(".problem-card:visible").first();
  const heading = card.getByRole("heading");
  const link = card.getByRole("link");
  const solution = card.locator("div:has(> svg.concept-figure)").last();
  await expect(solution).toHaveCSS("opacity", "0");
  await expect(heading).toBeInViewport();
  await heading.hover();
  await expect(solution).toHaveCSS("opacity", "1");
  await expect(link).not.toHaveCSS("box-shadow", "none");
  const highlight = () =>
    link.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((animation) => animation.finished));
      const { borderColor, boxShadow, color } = getComputedStyle(el);
      return { borderColor, boxShadow, color };
    });
  const fromCard = await highlight();
  await heading.click();
  await expect(page).toHaveURL(/#problem$/);
  await link.hover();
  expect(await highlight()).toEqual(fromCard);
  await link.click();
  await expect(page).toHaveURL(/#cryptographic-property$/);
});

test("focusing a solution previews the destination diagram without moving the card", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.locator('[aria-labelledby="problem-title"] article:visible');
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) {
    const link = card.getByRole("link");
    const figures = card.locator("div:has(> svg.concept-figure)");
    const target = await link.getAttribute("href");
    const destination = page.locator(`${target} svg.concept-figure:visible`);
    await expect(figures.first()).toBeVisible();
    await expect(figures.last()).toHaveCSS("opacity", "0");
    const height = await card.evaluate((el) => el.offsetHeight);
    await link.focus();
    await expect(figures.first()).toHaveCSS("opacity", "0");
    await expect(figures.last()).toHaveCSS("opacity", "1");
    expect(await figures.last().locator("svg.concept-figure").innerHTML()).toBe(
      await destination.innerHTML(),
    );
    expect(await card.evaluate((el) => el.offsetHeight)).toBe(height);
  }
});

test("the FAQ lists the home sections in page order with the question each one shows", async ({
  page,
}) => {
  await page.goto("/?lang=en");
  const rows = await page
    .locator('[aria-labelledby="faq-title"] nav a[href^="#"]:not([href="#mailing-list"])')
    .evaluateAll((links) =>
      links.map((link) => [
        link.getAttribute("href"),
        link.querySelector(".font-semibold.text-balance")?.textContent,
      ]),
    );
  const sections = await page
    .locator(".home-section-question a")
    .evaluateAll((links) => links.map((link) => [link.getAttribute("href"), link.textContent]));
  expect(sections).toHaveLength(10);
  expect(rows).toEqual(sections);
});

test("the headline stays on one desktop line and is larger than every section title", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?lang=en");
    const { lines, title, section } = await page.evaluate(() => {
      const headline = document.querySelector<HTMLElement>(".hero-title")!;
      const style = getComputedStyle(headline);
      return {
        lines: Math.round(headline.offsetHeight / Number.parseFloat(style.lineHeight)),
        title: Number.parseFloat(style.fontSize),
        section: Math.max(
          ...[...document.querySelectorAll(".home-section-title")].map((element) =>
            Number.parseFloat(getComputedStyle(element).fontSize),
          ),
        ),
      };
    });
    expect(title).toBeGreaterThan(section);
    if (width === 1440) expect(lines).toBe(1);
  }
});

test("related cards sit in one sideways row on a phone and can be stepped through", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=en#live-apps");
  const rows = page.locator(".swipe-row");
  await expect(rows).toHaveCount(7);
  for (const row of await rows.all()) {
    const tops = await row
      .locator(":scope > li")
      .evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  const apps = page.locator('[aria-labelledby="live-apps-title"]');
  // The dots are in the server markup; they respond once React has started this section.
  await expect(async () => {
    await apps.getByRole("button", { name: "WeTube" }).click();
    await expect(apps.getByRole("heading", { name: "WeTube" })).toBeInViewport({
      ratio: 1,
      timeout: 500,
    });
  }).toPass();
});

test.describe("mobile card rows with entrance animations", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "no-preference",
  });

  for (const lang of ["en", "ar"]) {
    test(`swipe rows scroll only sideways and dot taps keep the page still (${lang})`, async ({
      page,
    }) => {
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator(".topbar-nojs")).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => history.scrollRestoration)).toBe("auto");
      await page.evaluate(() => document.fonts.ready);

      // Measure before the offscreen cards enter view and finish their reveal.
      const rows = page.locator(".swipe-row");
      await expect(rows).toHaveCount(7);
      for (const row of await rows.all()) {
        expect(await row.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(
          1,
        );
      }

      for (const id of ["problem", "core-features", "live-apps"]) {
        const row = page.locator(`[aria-labelledby="${id}-title"] .swipe-row`);
        // Leave the top of the card above the viewport, with its dots in reach.
        const scrollY = await row.evaluate((el) => {
          window.scrollBy({ top: el.getBoundingClientRect().bottom - 320, behavior: "instant" });
          return window.scrollY;
        });
        const lastDot = row.locator("..").locator("button[aria-current]").last();
        await lastDot.tap();
        await expect(lastDot).toHaveAttribute("aria-current", "true");
        await expect
          .poll(() =>
            row.evaluate((el) => {
              const card = el.lastElementChild!.getBoundingClientRect();
              return Math.abs(card.left + card.width / 2 - window.innerWidth / 2);
            }),
          )
          .toBeLessThanOrEqual(1);
        expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
      }
    });
  }
});

test("the live apps arrows reach the last app and stop there", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?lang=en#live-apps");
  const apps = page.locator('[aria-labelledby="live-apps-title"]');
  const next = apps.getByRole("button", { name: "Next" });
  const last = apps.getByRole("heading", { name: "bitbones" });
  await expect(last).not.toBeInViewport();
  // The arrows respond only once React has attached to the server-rendered page.
  await expect(async () => {
    await next.click();
    await expect(apps.getByRole("button", { name: "Previous" })).toBeEnabled({ timeout: 1500 });
  }).toPass();
  await next.click();
  await expect(next).toBeDisabled();
  await expect(last).toBeInViewport({ ratio: 1 });
});

test("the live apps section says Bitsocial is not one app and when its own app is due", async ({
  page,
}) => {
  await page.goto("/?lang=en#live-apps");
  const section = page.locator("section", { has: page.locator("#live-apps-title") });
  await expect(section.getByText("not one app to download")).toBeVisible();
  const heading = section.getByRole("heading", { name: "An app called Bitsocial is coming." });
  await expect(heading.getByRole("link")).toHaveAttribute("href", "/projects/bitsocial-app");
  await expect(section.getByText("by the end of 2027")).toBeVisible();
  await expect(section.getByRole("link", { name: "Learn More" })).toHaveAttribute(
    "href",
    "https://docs.bitsocial.net/flagship-bitsocial-app/",
  );
});
