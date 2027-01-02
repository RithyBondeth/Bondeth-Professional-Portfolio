import { expect, test } from "@playwright/test";

test("touch devices keep a still pixel field while the detail cover animates", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    deviceScaleFactor: 3,
    reducedMotion: "no-preference",
  });
  await page.goto("/en/projects/apsara-talent");
  const field = page.locator(".ambient-glyphs");
  await expect(field).toHaveJSProperty("width", 390);
  await expect(page.locator(".ambient-blob").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  const cover = page.locator("[data-cover] canvas");
  await expect(cover).toHaveAttribute("data-active", "");
  expect(
    await cover.evaluate((el: HTMLCanvasElement) => el.width / el.clientWidth),
  ).toBeLessThan(1.3);
  const pixels = () =>
    field.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const before = await pixels();
  await page.mouse.move(85, 100);
  await page.waitForTimeout(350);
  expect((await pixels()) === before).toBe(true);
  await page.close();
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`client navigation respects ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute(
      "data-motion",
      reducedMotion === "reduce" ? "quiet" : "full",
    );
    await page.evaluate(() => {
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        const animation = animate.apply(this, args);
        if (animation.id === "route-entrance")
          document.documentElement.dataset.entrance = location.pathname;
        return animation;
      };
    });
    await page.locator('main a[href="/en/profile"]').first().click();
    await expect(page).toHaveURL(/\/en\/profile$/);
    await expect(page.locator("main a[download]")).toBeVisible();
    if (reducedMotion === "reduce")
      await expect(page.locator("html")).not.toHaveAttribute("data-entrance");
    else
      await expect(page.locator("html")).toHaveAttribute(
        "data-entrance",
        "/en/profile",
      );
  });
}

test("gallery delays distant images and keeps a preview until the large image decodes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/projects");
  const images = page.locator(".project-card-preview img[data-card-media]");
  await expect(images.last()).toHaveAttribute("loading", "lazy");
  await expect(images.last()).toHaveJSProperty("complete", false);
  const card = page.locator(".project-card-preview:has(button)").first();
  await card
    .locator("img")
    .first()
    .evaluate((el: HTMLImageElement) => el.decode());
  let resume!: () => void;
  const pending = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route("**/_next/image?**", async (route) => {
    if (Number(new URL(route.request().url()).searchParams.get("w")) >= 1440)
      await pending;
    await route.continue();
  });
  await card.getByRole("button").click();
  const dialog = card.getByRole("dialog");
  await expect(dialog.locator('img[alt=""]')).toHaveJSProperty(
    "complete",
    true,
  );
  resume();
  await expect(dialog.locator("img")).toHaveCount(1, { timeout: 15000 });
  await expect(dialog.locator("img")).toHaveJSProperty("complete", true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("scrolling past GitHub does not hover buildings beneath a stationary cursor", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en");
  const chart = page.locator("#github .fc-chart");
  test.skip(!(await chart.count()), "Optional GitHub activity unavailable");
  await chart.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(page.locator("html")).not.toHaveAttribute("data-scrolling");
  const point = await chart.evaluate((el) => {
    const box = el.getBoundingClientRect();
    for (let y = box.top + 20; y < box.bottom; y += 5) {
      const x = box.left + box.width / 2;
      if (document.elementFromPoint(x, y)?.closest('.fc-block[opacity="1"]'))
        return { x, y };
    }
    throw new Error("No visible contribution at chart center");
  });
  await page.mouse.move(point.x, point.y);
  await expect(chart.locator(".fc-hovered")).toHaveCount(1);
  await page.evaluate(async () => {
    for (let i = 0; i < 12; i++) {
      scrollBy(0, 6);
      await new Promise(requestAnimationFrame);
    }
  });
  await expect(chart.locator(".fc-hovered")).toHaveCount(0);
  await expect(page.locator(".fc-tooltip-visible")).toHaveCount(0);
});

test("footer terrain waits until scrolling stops", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveClass(/reveal-js/);
  const terrain = page.locator("footer canvas").last();
  const builtDuringScroll = await terrain.evaluate(async (canvas) => {
    scrollTo(0, document.body.scrollHeight);
    for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
    return canvas.hasAttribute("width");
  });
  expect(builtDuringScroll).toBe(false);
  await expect(terrain).toHaveAttribute("width", /^[1-9]/);
});
