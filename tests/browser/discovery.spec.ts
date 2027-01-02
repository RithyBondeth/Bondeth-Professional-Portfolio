import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

for (const lang of ["en", "km"]) {
  test(`${lang} skills, shareable filters and history`, async ({ page }) => {
    await page.goto(`/${lang}#skills`);
    await page
      .locator('#skills ul:not([aria-hidden]) a[href$="skill=Python"]')
      .click();
    await expect(page).toHaveURL(/projects\?skill=Python$/);
    const input = page.locator("#project-search");
    await input.fill("AskDB");
    await expect(page).toHaveURL(/skill=Python&q=AskDB$/);
    await page.reload();
    await expect(input).toHaveValue("AskDB");
    await expect(page.locator("main h3")).toHaveText(["AskDB"]);
    await page.locator('[role=search] button[aria-label*="Python"]').click();
    await expect(page).toHaveURL(/projects\?q=AskDB$/);
    await page.goBack();
    await expect(
      page.locator('[role=search] button[aria-label*="Python"]'),
    ).toBeVisible();
  });

  test(`${lang} recruiter view and case study connections`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/profile`);
    await expect(page.locator("main header")).toContainText("UTC+7");
    await page.locator("main details summary").first().click();
    await expect(page.locator("main details p").first()).toBeVisible();
    await page.locator('main a[href$="/projects/askdb"]').click();
    await expect(page.locator("#architecture li")).toHaveCount(4);
    await expect(page.locator("#architecture")).toContainText("SQLGlot");
    await page.locator("#architecture .map-layer").nth(1).click();
    await expect(
      page.locator("#architecture [data-active=true] .map-mobile-description"),
    ).toBeVisible();
    await expect(
      page.locator('main aside a[href$="/labs/llm-evals"]'),
    ).toBeVisible();
    await page
      .locator(
        'main aside a[href$="/blog/designing-llm-evals-that-catch-regressions"]',
      )
      .click();
    await expect(
      page.locator('main aside a[href$="/projects/askdb"]'),
    ).toBeVisible();
    await page.goto(`/${lang}/projects/apsara-talent`);
    await expect(
      page.locator('main aside a[href$="/labs/semantic-search"]'),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(390);
  });

  test(`${lang} blog restores shared filters`, async ({ page }) => {
    await page.goto(`/${lang}/blog?format=note&q=RAG`);
    const input = page.locator("main input[type=search]");
    await expect(input).toHaveValue("RAG");
    await page
      .locator("main button[aria-pressed=false][aria-label]")
      .first()
      .click();
    await expect(page).toHaveURL(/category=/);
    await page.reload();
    await expect(
      page.locator("main button[aria-pressed=true][aria-label]"),
    ).toHaveCount(1);
    await expect(input).toHaveValue("RAG");
  });
}

test("Khmer contact errors use the form locale", async ({ page }) => {
  await page.goto("/km#contact");
  await page.locator("#contact #name").fill("   ");
  await page.locator("#contact #email").fill("test@example.com");
  await page.locator("#contact #message").fill("Request for a project");
  await page.locator("#contact button[type=submit]").click();
  await expect(page.locator("#contact [role=alert]")).toHaveText(
    "សូមបញ្ចូលឈ្មោះរបស់អ្នក។",
  );
});

test("architecture map plays and lets visitors take over at a layer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/projects/apsara-talent#architecture");
  const map = page.locator("#architecture");
  const active = map.locator(".map-layer[aria-pressed=true]");
  await expect(map.locator(".map-wires")).toHaveCount(3);
  await expect(active).toContainText("Clients");
  await map.getByRole("button", { name: "Play flow" }).click();
  await expect(active).toContainText("Gateway", { timeout: 8000 });
  await map.getByRole("button", { name: /Services/ }).click();
  await expect(map.getByRole("button", { name: "Play flow" })).toBeVisible();
  await expect(map.locator(".map-inspector")).toContainText(
    "contracts library",
  );
  await map.getByRole("button", { name: "Next layer" }).click();
  await expect(active).toContainText("PostgreSQL");
  await map.getByRole("button", { name: "Previous layer" }).click();
  await expect(active).toContainText("Services");
});

for (const fallback of [false, true]) {
  test(`architecture zoom, pan and ${fallback ? "fallback" : "native"} fullscreen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    if (fallback)
      await page.addInitScript(() => {
        Element.prototype.requestFullscreen = () =>
          Promise.reject(new Error("unsupported"));
      });
    await page.goto("/en/projects/apsara-talent#architecture");
    const map = page.locator("#architecture");
    const board = map.locator(".map-board");
    const action = (name: string) =>
      map.getByRole("button", { name, exact: true });
    await action("Zoom in").click();
    await expect(map.locator("output")).toHaveText("125%");
    const before = (await board.boundingBox())!;
    const target = (await map.locator(".map-layer").nth(1).boundingBox())!;
    const x = target.x + target.width / 2,
      y = target.y + target.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 60, y + 24, { steps: 6 });
    await page.mouse.up();
    expect((await board.boundingBox())!.x - before.x).toBeCloseTo(60, 0);
    await expect(map.locator(".map-layer").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await action("Zoom out").click();
    await expect(map.locator("output")).toHaveText("100%");
    await action("Fullscreen").click();
    await expect(action("Exit fullscreen")).toBeVisible();
    await expect
      .poll(() =>
        map.locator(".architecture-map").evaluate((el) => el.clientHeight),
      )
      .toBe(900);
    await map.locator(".map-viewport").hover();
    await page.mouse.wheel(0, -100);
    await expect(map.locator("output")).not.toHaveText("100%");
    await action("Fit diagram").click();
    await expect(map.locator("output")).toHaveText("100%");
    await action("Exit fullscreen").click();
    await expect(action("Fullscreen")).toBeVisible();
    await expect(map.locator(".map-layer").first()).toBeVisible();
  });
}
