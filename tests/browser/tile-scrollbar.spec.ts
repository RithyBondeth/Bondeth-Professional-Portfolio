import { expect, test } from "@playwright/test";

test("article tiles jump to headings, scrub and respond to keys", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/blog/streaming-llm-responses-nextjs");
  const tray = page.getByRole("scrollbar", { name: "Reading position" });
  const tiles = tray.locator("[data-index]");
  await expect(tiles).toHaveCount(24);
  await expect(tray).toBeVisible();
  const marker = tray.locator('[data-start="true"]').first();
  const first = page.locator(".prose :is(h2,h3)[id]").first();
  await marker.hover();
  await expect(page.locator(".tsb-tip")).toContainText(
    (await first.innerText()).replace(/\s*#$/, "").trim(),
  );
  await marker.click();
  await expect
    .poll(() =>
      first.evaluate((el) => Math.round(el.getBoundingClientRect().top)),
    )
    .toBeCloseTo(112, -1);
  await tray.press("End");
  await expect(tray).toHaveAttribute("aria-valuenow", "100");
  await tray.press("Home");
  await expect(tray).toHaveAttribute("aria-valuenow", "0");
  await tray.press("ArrowDown");
  await expect(tray).toHaveAttribute("aria-valuenow", "13");
  const from = (await tiles.nth(2).boundingBox())!;
  const to = (await tiles.nth(20).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
    steps: 15,
  });
  await page.mouse.up();
  await expect
    .poll(async () => Number(await tray.getAttribute("aria-valuenow")))
    .toBeGreaterThan(78);
  await page.getByRole("button", { name: "Back to top", exact: true }).click();
  await expect(tray).toHaveAttribute("aria-valuenow", "0");
  await page.locator("[data-cover] header a").click();
  await expect(page).toHaveURL(/\/en\/blog$/);
  await expect(page.getByRole("scrollbar")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-tsb-hide-scrollbar",
    "",
  );
});

test.describe("compact Khmer tile dock", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });
  test("tapping a tile moves the page and updates the percentage", async ({
    page,
  }) => {
    await page.goto("/km/blog/streaming-llm-responses-nextjs");
    const tray = page.getByRole("scrollbar", { name: "ទីតាំងអាន" });
    await expect(page.locator(".tsb-root")).toHaveAttribute(
      "data-compact",
      "true",
    );
    await tray.locator('[data-index="16"]').tap();
    await expect
      .poll(async () => Number(await tray.getAttribute("aria-valuenow")))
      .toBeGreaterThan(62);
    await expect(tray).toHaveAttribute("aria-valuetext", /%[,] .+/);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(360);
  });
});

for (const path of [
  "projects/apsara-talent",
  "labs/structured-output",
  "labs/rag-retrieval",
  "labs/llm-evals",
  "labs/ai-agent",
  "labs/prompt-playground",
  "labs/ai-guardrails",
  "labs/semantic-search",
  "labs/document-intelligence",
  "labs/voice-ai",
]) {
  test(`${path} has a section rail outside the working area`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en/" + path);
    const tray = page.getByRole("scrollbar");
    await expect(tray.locator("[data-index]")).toHaveCount(24);
    const marker = tray.locator('[data-start="true"]').first();
    await expect(marker).toBeVisible();
    expect(
      await page
        .locator("[data-tile-content]")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().right <=
            document.querySelector(".tsb-root")!.getBoundingClientRect().left,
        ),
    ).toBe(true);
    await marker.click();
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(100);
    await tray.press("End");
    await expect(tray).toHaveAttribute("aria-valuenow", "100");
    await tray.press("Home");
    await expect(tray).toHaveAttribute("aria-valuenow", "0");
    await page.locator("[data-cover] header a").click();
    await expect(page).toHaveURL(new RegExp("/en/" + path.split("/")[0] + "$"));
    await expect(tray).toHaveCount(0);
  });
}

test("the Khmer lab dock clears the input during editing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/km/labs/rag-retrieval");
  const tray = page.getByRole("scrollbar", { name: "ទីតាំងអាន" });
  await expect(tray).toBeVisible();
  const input = page.locator("#retrieval-query");
  await input.fill("Test");
  await expect(page.locator(".tsb-root")).toBeHidden();
  await input.blur();
  await expect(tray).toBeVisible();
  await expect(input).toHaveValue("Test");
});
