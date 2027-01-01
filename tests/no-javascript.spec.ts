import { expect, test, type Route } from "@playwright/test";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 460 } });

  test("the app diagram links to each project on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/?lang=en#core-features");
    const section = page.locator('[aria-labelledby="core-features-title"]');
    const links = section.locator('.concept-figure a[href^="/projects/"]');
    const apps = [
      ["5chan", "5chan"],
      ["Seedit", "seedit"],
      ["WeTube", "wetube"],
      ["Infinipedia", "infinipedia"],
      ["People's Archive", "peoples-archive"],
      ["Bitsocial Forum", "bitsocial-forum"],
    ];
    await expect(links).toHaveText(apps.map(([name]) => name));
    for (const [index, [name, slug]] of apps.entries()) {
      const link = links.nth(index);
      await expect(link).toHaveAccessibleName(name);
      await expect(link).toHaveAttribute("href", `/projects/${slug}`);
      await expect(link).toBeVisible();
      expect(await link.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    }

    const thread = section
      .locator("figure")
      .filter({ hasText: "Same conversation. Different apps." });
    for (const app of ["Seedit", "Bitsocial Forum"]) {
      await expect(thread.getByText(app, { exact: true })).toBeVisible();
    }
    for (const text of ["askseedit.bso", "Pancakes or waffles?", "Pancakes for me."]) {
      await expect(thread.getByText(text, { exact: true })).toHaveCount(2);
    }
    expect(await thread.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("lands an old comparison link on the docs page that replaced it", async ({ page }) => {
    for (const { anchor, path } of [
      { anchor: "nostr-comparison", path: "/comparisons/nostr/" },
      {
        anchor: "mastodon-comparison",
        path: "/comparisons/activitypub/#identity-belongs-to-a-domain",
      },
      { anchor: "freenet-comparison", path: "/comparisons/freenet/" },
    ]) {
      await page.goto(`/?lang=it&theme=dark#${anchor}`);
      const link = page.locator(`a#${anchor}`);
      await expect(link).toHaveAttribute("href", `https://docs.bitsocial.net${path}`);
      await expect(link).toBeInViewport();
    }
  });

  test("draws how each approach connects communities without scrolling sideways", async ({
    page,
  }) => {
    for (const { lang, width } of [
      { lang: "en", width: 1440 },
      { lang: "de", width: 320 },
      { lang: "ar", width: 375 },
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}#decentralized`);
      const section = page.locator("section", { has: page.locator("#decentralized") });
      for (const card of await section.locator("details").all()) {
        if ((await card.isVisible()) && (await card.getAttribute("open")) === null) {
          await card.locator("summary").click();
        }
      }
      const drawings = section.getByRole("img");
      await expect(drawings).toHaveCount(3);
      for (const drawing of await drawings.all()) {
        await expect(drawing).toHaveAccessibleName(/\S/);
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

// The server markup also holds the controls for browsers without JavaScript. Everyone else must
// never see them, not even for the moment before React starts.
test.describe("before JavaScript has loaded", () => {
  for (const { lang, width } of [
    { lang: "en", width: 1440 },
    { lang: "en", width: 1150 },
    { lang: "de", width: 1150 },
    { lang: "ar", width: 1440 },
    { lang: "en", width: 390 },
  ]) {
    test(`shows the final topbar and comparison in ${lang} at ${width}px`, async ({ page }) => {
      let allowScripts!: () => void;
      const scriptsReady = new Promise<void>((resolve) => {
        allowScripts = resolve;
      });
      await page.route("**/*", async (route) => {
        if (route.request().resourceType() === "script") await scriptsReady;
        await route.continue();
      });
      const layout = () =>
        page.evaluate(() => {
          const comparison = document.querySelector("#decentralized")!.closest("section")!;
          const boxes = [
            ...document.querySelectorAll("nav a, nav button, nav summary"),
            ...comparison.querySelectorAll("[role=tab], [role=tabpanel], details"),
          ];
          return boxes
            .filter((element) => element.checkVisibility({ visibilityProperty: true }))
            .map((element) => {
              const { left, width: boxWidth } = element.getBoundingClientRect();
              return [Math.round(left), Math.round(boxWidth)];
            });
        });

      await page.setViewportSize({ width, height: 900 });
      let before: number[][];
      try {
        await page.goto(`/?lang=${lang}`, { waitUntil: "commit" });
        await expect(page.locator("footer")).toBeAttached();
        // Firefox holds document.fonts.ready until the scripts have loaded.
        await expect.poll(() => page.evaluate(() => document.fonts.check("16px Exo"))).toBe(true);
        await expect(page.locator(".topbar-nojs")).toBeAttached();
        before = await layout();
      } finally {
        allowScripts();
      }
      await expect(page.locator(".topbar-nojs")).toHaveCount(0);
      // Sections start separately. This one is done when its version without JavaScript is gone.
      await expect(page.locator("section:has(#decentralized) details")).toHaveCount(0);
      await expect.poll(layout).toEqual(before);
    });
  }
});

test.describe("when scripts cannot run", () => {
  const isScript = (route: Route) => route.request().resourceType() === "script";
  const cases: Record<string, (route: Route) => Promise<void> | undefined> = {
    "are blocked": async (route) => {
      if (route.request().resourceType() !== "document") return route.continue();
      const response = await route.fetch();
      const headers = { ...response.headers(), "content-security-policy": "script-src 'none'" };
      return route.fulfill({ response, headers });
    },
    "fail to load": (route) => (isScript(route) ? route.abort() : route.continue()),
    "fail to load after the first one": (route) =>
      /\/bootstrap[^/]*$/.test(route.request().url()) ? route.abort() : route.continue(),
    "are too new for the browser": (route) =>
      isScript(route)
        ? route.fulfill({ body: "unsupported syntax", contentType: "text/javascript" })
        : route.continue(),
  };

  for (const [reason, handle] of Object.entries(cases)) {
    test(`keeps the controls that work without JavaScript if scripts ${reason}`, async ({
      page,
    }) => {
      await page.route("**/*", handle);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/");
      await expect(page.locator(".topbar-nojs .with-js:visible")).toHaveCount(0);
      await page.locator(".topbar-nojs-controls summary:visible").first().click();
      await expect(page.locator('.topbar-nojs-controls a[href*="lang=it"]')).toBeVisible();
    });
  }
});

test("a refresh further down the home page never shows the old position first", async ({
  page,
}) => {
  const scrollTop = () => page.evaluate(() => Math.round(window.scrollY));
  await page.goto("/");
  await expect(page.locator(".topbar-nojs")).toHaveCount(0);
  // The guard that keeps a fresh page at the top hands scrolling back to the visitor.
  await expect.poll(() => page.evaluate(() => history.scrollRestoration)).toBe("auto");
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
  await expect.poll(scrollTop).toBe(1500);

  let allowScripts!: () => void;
  const scriptsReady = new Promise<void>((resolve) => {
    allowScripts = resolve;
  });
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") await scriptsReady;
    await route.continue();
  });
  try {
    await page.reload({ waitUntil: "commit" });
    await expect(page.locator("footer")).toBeAttached();
    // Long enough for the browser to restore the old position, which it does within a few frames.
    await page.waitForTimeout(500);
    expect(await scrollTop()).toBe(0);
  } finally {
    allowScripts();
  }
  await expect(page.locator(".topbar-nojs")).toHaveCount(0);
  expect(await scrollTop()).toBe(0);
});
