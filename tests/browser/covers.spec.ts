import { expect, test } from "@playwright/test";

test("only the full article uses interactive glyphs, leaving cards unchanged", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/blog");
  await expect(page.locator("[data-cover]")).toHaveCount(0);
  const tile = page.locator(
    'article a[href="/en/blog/background-jobs-idempotency-retries"]:has([data-cover-preview])',
  );
  const slug = (await tile.getAttribute("href"))!.split("/").pop()!;
  await tile.click();
  await expect(page).toHaveURL(new RegExp("/en/blog/" + slug + "$"));
  const hero = page.locator("[data-cover][data-detail]");
  await expect(hero).toHaveAttribute("data-cover", slug);
  await expect(page.locator("[data-cover]")).toHaveCount(1);
  await expect(page.locator("[data-cover-preview] [data-cover]")).toHaveCount(
    0,
  );
  await hero.scrollIntoViewIfNeeded();
  const canvas = hero.locator("canvas");
  await expect(hero.locator("h1")).toContainText("Background Jobs");
  await expect(hero.locator("h1")).toHaveCSS("font-family", /ubuntu/i);
  await expect(canvas).toHaveAttribute("data-active", "");
  const snapshot = () =>
    canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  const first = await snapshot();
  await expect.poll(async () => (await snapshot()) !== first).toBe(true);
  await hero.hover({ position: { x: 25, y: 145 } });
  await hero.click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).toHaveAttribute("width", "0");
  await expect(hero.locator("img")).toHaveJSProperty("naturalWidth", 960);
});

test("mobile Khmer case study keeps its zoomable screenshot in reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/km/projects");
  await expect(page.locator(".project-card-preview img").first()).toBeVisible();
  await expect(page.locator("[data-cover]")).toHaveCount(0);
  await page.goto("/km/projects/bondeth-ai");
  const hero = page.locator("[data-cover][data-detail]");
  await hero.hover();
  await expect(hero.locator("canvas")).toHaveAttribute("width", "0");
  await expect(hero.locator("img").first()).toHaveJSProperty(
    "naturalWidth",
    960,
  );
  const preview = page.locator("[data-project-preview]");
  await expect(preview.locator("img").first()).toBeVisible();
  await preview.getByRole("button").click();
  await expect(preview.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(preview.getByRole("dialog")).toBeHidden();
  await hero.getByRole("link").click();
  await expect(page).toHaveURL(/\/km\/projects$/);
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("static illustrations use only type for each pattern", async ({
  request,
}) => {
  for (const key of [
    "project-bondex-notch",
    "blog-background-jobs-idempotency-retries",
    "blog-rag-pgvector-postgres",
    "blog-streaming-llm-responses-nextjs",
  ]) {
    const res = await request.get("/api/covers/" + key);
    expect(res.ok()).toBe(true);
    const svg = await res.text();
    expect(svg).toContain("<text");
    expect(svg).not.toMatch(/<(?:circle|ellipse|path)\b/);
  }
});

test("article cover contains the back link and headline across screen sizes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [lang, width] of [
    ["en", 1440],
    ["en", 390],
    ["km", 1440],
    ["km", 390],
  ] as const) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/" + lang + "/blog/streaming-llm-responses-nextjs");
    const hero = page.locator("[data-cover]");
    await expect(hero.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const metrics = () =>
      hero.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const link = el.querySelector("header a")!.getBoundingClientRect();
        const title = el.querySelector("h1")!.getBoundingClientRect();
        return [
          rect.left,
          rect.top,
          rect.width,
          document.documentElement.scrollWidth,
          link.top >=
            document.querySelector("nav")!.getBoundingClientRect().bottom &&
            link.bottom < title.top &&
            title.bottom <= rect.bottom &&
            Math.abs(link.left - title.left) < 1,
        ];
      });
    await expect.poll(metrics).toEqual([0, 0, width, width, true]);
    await page.locator("[data-cover] header a").click();
    await expect(page).toHaveURL(new RegExp("/" + lang + "/blog$"));
  }
});

test("project titles share the animated full-width blog header", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/projects/apsara-talent");
  const hero = page.locator("[data-cover]");
  await expect(hero).toHaveCount(1);
  await expect(hero.locator("canvas")).toHaveAttribute("data-active", "");
  await expect(hero.locator("h1")).toContainText("Apsara Talent");
  const back = hero.getByRole("link", { name: "Back to all projects" });
  await expect
    .poll(() =>
      hero.evaluate((el) => {
        const rect = el.getBoundingClientRect(),
          link = el.querySelector("header a")!.getBoundingClientRect(),
          title = el.querySelector("h1")!.getBoundingClientRect();
        return (
          rect.x === 0 &&
          rect.y === 0 &&
          rect.width === innerWidth &&
          link.left < innerWidth / 4 &&
          link.top < rect.height / 2 &&
          title.top > rect.height / 2 &&
          title.bottom <= rect.bottom &&
          Math.abs(link.left - title.left) < 1
        );
      }),
    )
    .toBe(true);
  await back.click();
  await expect(page).toHaveURL(/\/en\/projects$/);
  await expect(page.locator(".project-card-preview img").first()).toBeVisible();
  await expect(page.locator("[data-cover]")).toHaveCount(0);
});

for (const [lang, width] of [
  ["en", 1440],
  ["km", 390],
] as const) {
  test(`${lang} lab covers keep the tools accessible and return to the Labs cards`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({
      reducedMotion: lang === "en" ? "no-preference" : "reduce",
    });
    for (const slug of [
      "llm-evals",
      "rag-retrieval",
      "structured-output",
      "ai-agent",
      "semantic-search",
      "document-intelligence",
      "voice-ai",
    ]) {
      await page.goto(`/${lang}/labs/${slug}`);
      const hero = page.locator("[data-cover]");
      await expect(hero).toHaveAttribute("data-cover", slug);
      await expect(hero.locator("h1")).toBeVisible();
      await expect(hero.locator("img")).toHaveJSProperty("naturalWidth", 960);
      if (lang === "en")
        await expect(hero.locator("canvas")).toHaveAttribute("data-active", "");
      else await expect(hero.locator("canvas")).toHaveAttribute("width", "0");
      await expect
        .poll(() =>
          hero.evaluate((el) => {
            const box = el.getBoundingClientRect();
            const back = el.querySelector("header a")!.getBoundingClientRect();
            const title = el.querySelector("h1")!.getBoundingClientRect();
            return (
              box.left === 0 &&
              box.width === innerWidth &&
              back.top < title.top &&
              title.bottom <= box.bottom &&
              Math.abs(title.left - back.left) < 1 &&
              document.body.scrollWidth === innerWidth
            );
          }),
        )
        .toBe(true);
      const input = page.locator("main textarea").first();
      await input.fill("Portfolio lab test");
      await expect(input).toHaveValue("Portfolio lab test");
      await hero.getByRole("link").click();
      await expect(page).toHaveURL(new RegExp("/" + lang + "/labs$"));
      await expect(page.locator("[data-cover]")).toHaveCount(0);
    }
  });
}

test("scrolling reuses glyph layers and the cover resumes on rest", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/projects/apsara-talent");
  await expect(page.locator("[data-cover] canvas")).toHaveAttribute(
    "data-active",
    "",
  );
  await expect(page.locator(".ambient-glyphs")).toHaveCSS(
    "position",
    "absolute",
  );

  const result = await page.evaluate(async () => {
    const ambient =
      document.querySelector<HTMLCanvasElement>(".ambient-glyphs")!;
    const cover = document.querySelector<HTMLCanvasElement>(
      "[data-cover] canvas",
    )!;
    const paints = [0, 0];
    const restore = [ambient, cover].map((canvas, i) => {
      const ctx = canvas.getContext("2d")!;
      const clear = ctx.clearRect;
      ctx.clearRect = (...args) => {
        paints[i]++;
        clear.apply(ctx, args);
      };
      return () => {
        ctx.clearRect = clear;
      };
    });
    const initial = scrollY;
    for (let step = 1; step <= 16; step++) {
      window.scrollTo({ top: step * 8, behavior: "instant" });
      await new Promise(requestAnimationFrame);
    }
    const moved =
      scrollY > initial &&
      document.documentElement.hasAttribute("data-scrolling");
    const during = [...paints];
    await new Promise((resolve) => setTimeout(resolve, 400));
    restore.forEach((reset) => reset());
    return { moved, during, after: paints };
  });
  expect(result.moved).toBe(true);
  expect(result.during[0]).toBeLessThan(4);
  expect(result.during[1]).toBeLessThan(4);
  expect(result.after[1]).toBeGreaterThan(result.during[1]);
});
