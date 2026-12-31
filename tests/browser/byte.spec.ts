import { expect, test } from "@playwright/test";

test("Byte plays each section's scene and stays keyboard accessible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  const hero = page.locator('[data-section-mascot="hero"]');
  await hero.hover();
  await expect(hero).toHaveAttribute("data-phase", "hover");
  const buttons = page.locator("main :is(h2,h3) [data-section-mascot]");
  // GitHub may be absent when the activity feed is unavailable.
  expect(await buttons.count()).toBeGreaterThanOrEqual(13);
  for (const button of await buttons.all()) {
    await button.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await button.press("Enter");
    await expect(button).toHaveAttribute("data-phase", "play");
    await expect(button).toBeFocused();
    expect(
      await button.evaluate((el) => {
        const stage = el.firstElementChild!;
        const prop = el.querySelector("svg:not([data-mood])")!;
        return (
          stage.getAnimations().length > 0 &&
          prop.getAnimations({ subtree: true }).length > 0
        );
      }),
    ).toBe(true);
  }
  await expect(hero).toHaveAttribute("data-phase", "rest");
});

test("Byte drags before chat loads and keeps the same position after opening", async ({
  page,
}) => {
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  const button = page.getByRole("button", {
    name: "Chat with Bondeth's pixel assistant",
  });
  await expect(button).toBeVisible();
  await button.hover();
  await page.mouse.down();
  await page.mouse.move(330, 320, { steps: 6 });
  await expect(button).toHaveAttribute("data-carry", "drag");
  await page.mouse.up();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  const before = await button.locator("..").boundingBox();
  await button.click();
  await expect(page.locator("#pixel-chat-panel")).toHaveAttribute(
    "aria-hidden",
    "false",
  );
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  expect(await button.locator("..").boundingBox()).toEqual(before);
});

test("Khmer mobile tap changes the expression without motion", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    await page.goto("/km", { waitUntil: "domcontentloaded" });
    const cap = page.locator('#education [data-section-mascot="education"]');
    await expect(cap).toHaveAccessibleName(/លេងជាមួយ Byte/);
    await cap.tap();
    await expect(cap.locator("svg[data-mood]")).toHaveAttribute(
      "data-mood",
      "wink",
    );
    expect(
      await cap.evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0);
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.goto("/km/missing-byte", { waitUntil: "domcontentloaded" });
    await expect(page.locator('[data-section-mascot="lost"]')).toBeVisible();
  } finally {
    await page.close();
  }
});

test("Byte thinks, speaks and smiles during a simulated chat reply", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Chat with Bondeth's pixel assistant" })
    .click();
  const header = page.locator("#pixel-chat-panel header svg[data-mood]");
  await expect(header).toBeVisible();
  // Control each chunk locally so assertions do not race a live model.
  await page.evaluate(() => {
    const original = window.fetch;
    window.fetch = (input, init) => {
      if (input !== "/api/chat") return original(input, init);
      const body = new ReadableStream({
        start(controller) {
          window.addEventListener(
            "test:token",
            () =>
              controller.enqueue(
                new TextEncoder().encode('{"type":"text","delta":"Hello"}\n'),
              ),
            { once: true },
          );
          window.addEventListener("test:done", () => controller.close(), {
            once: true,
          });
        },
      });
      return Promise.resolve(
        new Response(body, {
          headers: { "Content-Type": "application/x-ndjson" },
        }),
      );
    };
  });
  const input = page.locator("#pixel-chat-input");
  await input.fill("What AI systems does Bondeth build?");
  await input.press("Enter");
  await expect(header).toHaveAttribute("data-mood", "think");
  await page.evaluate(() => window.dispatchEvent(new Event("test:token")));
  await expect(header).toHaveAttribute("data-action", "talk");
  await page.evaluate(() => window.dispatchEvent(new Event("test:done")));
  await expect(header).toHaveAttribute("data-mood", "happy");
});

test("Byte recommends a matching tour, animates the stop and handles greetings locally", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/chat", (route) => {
    calls++;
    return route.fulfill({
      contentType: "application/x-ndjson",
      body: [
        { type: "guide", mood: "wink", tour: "hiring" },
        {
          type: "text",
          delta:
            "Start with Bondeth’s experience and see how he ships products.",
        },
        { type: "done" },
      ]
        .map((e) => JSON.stringify(e) + "\n")
        .join(""),
    });
  });
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Chat with Bondeth's pixel assistant" })
    .click();
  const input = page.locator("#pixel-chat-input");
  await input.fill("Hello Byte!");
  await input.press("Enter");
  await expect(page.getByText(/Would you like to see AI demos/)).toBeVisible();
  expect(calls).toBe(0);
  await input.fill("We need someone for our team. Where should I start?");
  await input.press("Enter");
  const tour = page.getByRole("button", { name: /Take the tour · Hiring/ });
  await expect(tour).toBeVisible();
  const header = page.locator("#pixel-chat-panel header svg[data-mood]");
  await expect(header).toHaveAttribute("data-mood", "wink");
  await expect(header).toHaveAttribute("data-action", "talk");
  await expect(header).toHaveAttribute("data-action", "listen");
  await tour.click();
  await expect(page).toHaveURL(/#experience$/);
  await expect(
    page.locator("#experience [data-section-mascot]"),
  ).toHaveAttribute("data-phase", "play");
  await page.getByRole("button", { name: /Next: See the work/ }).click();
  await expect(page).toHaveURL(/#projects$/);
  expect(calls).toBe(1);
});
