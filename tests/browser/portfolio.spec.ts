import { expect, test, type Locator } from "@playwright/test";

import { skillGroups } from "../../features/portfolio/data/portfolio";

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
for (const lang of ["en", "km"]) {
  test(`${lang} mobile portfolio and quick profile`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/" + lang);
    await expect(
      page.locator("main > section#education h3").first(),
    ).toBeVisible();
    await expect(
      page.locator("main > section#recognition article h3").first(),
    ).toBeVisible();
    await expect(
      page.locator("#education details, #recognition details"),
    ).toHaveCount(0);
    await expect(
      page.locator("#skills ul:not([aria-hidden]) .skill-badge-name"),
    ).toHaveText(
      skillGroups.flatMap(({ skills }) => skills.map(({ name }) => name)),
    );
    await expect(page.locator("main > section#media h2")).toBeVisible();
    // GitHub is optional when activity data is unavailable.
    await expect(page.locator("details #github, details #media")).toHaveCount(
      0,
    );
    await expect(page.locator("#projects h3")).toHaveText([
      "Apsara Talent",
      "AskDB",
      "Bondex Notch",
      /The Ghost Debt/,
    ]);
    await expect(page.locator("#showreel nav a")).toHaveText([
      "Bondex Notch",
      "Bondex Buddy",
      "Bondeth AI",
      "Apsara Wallet",
      "Apsara Assistant",
    ]);
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(390);
    const hero = page.locator("main > section").first();
    await expect(hero.locator('a[href="#contact"]')).toBeVisible();
    await hero.locator('a[href$="/profile"]').click();
    await expect(page).toHaveURL(new RegExp("/" + lang + "/profile$"));
    await expect(page.locator('main a[href*="/projects/"]')).toHaveCount(3);
    await expect(page.locator("main a[download]")).toHaveAttribute(
      "href",
      "/files/bondeth-resume.pdf",
    );
    await page.locator('main a[href$="/projects/askdb"]').click();
    const steps = page.locator(
      'section[aria-labelledby="workflow-title"] button[aria-pressed]',
    );
    await steps.nth(2).click();
    await expect(steps.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.locator('section[aria-labelledby="workflow-title"] p[aria-live]'),
    ).not.toBeEmpty();
    await page.goto("/" + lang + "#services");
    await expect(page.locator("#services")).toBeInViewport();
    expect(errors).toEqual([]);
  });
}
test("mobile navigation opens experience and the contact form handles a retry", async ({
  page,
}) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page
    .getByRole("link", { name: "Experience", exact: true })
    .first()
    .click();
  await expect(page.locator("#experience")).toBeInViewport();
  await page.locator('main a[href="#contact"]').first().click();
  await expect(page.locator("#contact")).toBeInViewport();
  let attempts = 0;
  await page.route("**/api/contact", (route) =>
    route.fulfill(
      ++attempts === 1
        ? { status: 503, json: { error: "Retry test" } }
        : { status: 200, json: { success: true } },
    ),
  );
  await page.locator("#contact #name").fill("Portfolio Test");
  await page.locator("#contact #email").fill("test@example.com");
  await page
    .locator("#contact #message")
    .fill("This form submission is intercepted locally.");
  const send = page.locator("#contact button[type=submit]");
  await send.click();
  await expect(page.locator("#contact [role=alert]")).toHaveText("Retry test");
  await send.click();
  await expect(page.locator("#contact .contact-success-pop")).toBeVisible();
  expect(attempts).toBe(2);
});

test("keyboard users can dismiss the mobile menu and focus recognition photos", async ({
  page,
}) => {
  await page.goto("/en");
  const menu = page.getByRole("button", { name: "Toggle menu" });
  await menu.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  const photo = page.locator("#recognition article a").first();
  await photo.focus();
  await expect(photo).toBeFocused();
});

test("desktop project flow shows measured before and after values", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/projects/bondex-notch");
  const panel = page.locator('section[aria-labelledby="workflow-title"]');
  await panel.getByRole("button", { name: /Core Animation/ }).click();
  await expect(panel.locator("[aria-live]")).toContainText("SwiftUI");
  await expect(panel.locator("figure").first()).toContainText("12–14%");
  await expect(panel.locator("figure").first()).toContainText("3%");
  await expect(panel.locator("figure").nth(1)).toContainText("1,100 ms");
  await expect(panel.locator("figure").nth(1)).toContainText("185 ms");
});

test("the glyph title rotates without a button or layout shift", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/en");
  const title = page.locator('h1 [data-rotate="true"]');
  const roles = title.locator("[data-phrase]");
  const words = roles.nth(1).locator("[data-word]");
  await expect(title).toHaveAttribute("data-ready", "");
  const initialHeight = await title.evaluate((el) => el.clientHeight);
  await expect(roles.nth(1)).toHaveCSS("visibility", "visible", {
    timeout: 15000,
  });
  await expect(words.last()).toHaveCSS("opacity", "1");
  await expect(title.locator("button")).toHaveCount(0);
  await expect(roles.first()).toHaveCSS("visibility", "visible", {
    timeout: 10000,
  });
  await expect(roles.first().locator("[data-word]").last()).toHaveCSS(
    "opacity",
    "1",
    { timeout: 12000 },
  );
  await expect(roles.nth(1)).toHaveCSS("visibility", "hidden");
  expect(await title.evaluate((el) => el.clientHeight)).toBe(initialHeight);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(title.locator("button")).toHaveCount(0);
  await expect(roles.first()).toHaveCSS("visibility", "visible");
});

test("glyph headings replay entering from either edge and the name replays on return", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/km");
  const name = page.locator('h1 [data-glyph="name"]');
  const heading = page.locator('#recognition h2 [data-glyph="heading"]');
  async function reveal(target: Locator) {
    // Scroll in steps to exercise the heading from both directions.
    // The effect can finish during the scroll, before Playwright polls again.
    const animatedDuringScroll = await target.evaluate(async (el) => {
      const canvas = el.querySelector("canvas")!;
      let animated = false;
      for (let i = 0; i < 60; i++) {
        const distance = el.getBoundingClientRect().top - innerHeight * 0.4;
        if (Math.abs(distance) < 8 || (distance < 0 && scrollY === 0)) break;
        window.scrollBy({
          top:
            Math.sign(distance) *
            Math.min(Math.abs(distance), innerHeight * 0.45),
          behavior: "instant",
        });
        await new Promise(requestAnimationFrame);
        if (!el.hasAttribute("data-waiting") && canvas.width > 0)
          animated = true;
      }
      return animated;
    });
    await expect(target).toBeInViewport({ ratio: 0.2 });
    await expect(target).not.toHaveAttribute("data-waiting", "");
    if (!animatedDuringScroll) {
      await expect(target.locator("canvas")).toHaveAttribute("width", /^[1-9]/);
    }
    await expect(target.locator("canvas")).toHaveAttribute("width", "0");
    await expect(target.locator("[data-word]").first()).toHaveCSS(
      "opacity",
      "1",
    );
  }
  await expect(name).toHaveText("Bondeth");
  await expect(name).toHaveAttribute("data-ready", "");
  await reveal(heading);
  await page
    .locator("#contact")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(heading).toHaveAttribute("data-waiting", "");
  await reveal(heading);
  await reveal(name);
  await expect(heading).toHaveAttribute("data-waiting", "");
  await reveal(heading);
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("glyphs dissolve and reform without leaving the viewport", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/en#services");
  const heading = page.locator("#services h2 [data-glyph]");
  const canvas = heading.locator("canvas");
  const move = async (edge: "top" | "bottom", inset: number) => {
    await heading.evaluate(
      (el, { edge, inset }) => {
        const r = el.getBoundingClientRect();
        window.scrollBy({
          top:
            edge === "top" ? r.bottom - inset : r.top - (innerHeight - inset),
          behavior: "instant",
        });
      },
      { edge, inset },
    );
  };
  const opacity = () =>
    heading
      .locator("[data-word]")
      .last()
      .evaluate((el) => Number(getComputedStyle(el).opacity));
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-ready", "");
  for (const edge of ["top", "bottom"] as const) {
    await move(edge, 240);
    await expect(canvas).toHaveAttribute("width", "0");
    await move(edge, 88);
    await expect(canvas).toHaveAttribute("width", /^[1-9]/);
    await expect.poll(opacity).toBeLessThan(0.85);
    await expect(heading).toBeInViewport();
    await move(edge, 61);
    await expect.poll(opacity).toBeLessThan(0.05);
    await move(edge, 125);
    await expect.poll(opacity).toBeGreaterThan(0.7);
    await move(edge, 240);
    await expect(canvas).toHaveAttribute("width", "0");
    await expect.poll(opacity).toBe(1);
  }
});

test("cursor scatters the name and headings, restores them and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1360, height: 850 });
  await page.goto("/en");
  const name = page.locator('h1 [data-glyph="name"]');
  const heading = page.locator('#services [data-glyph="heading"]');
  for (const target of [name, heading]) {
    if (target === heading) {
      // Keep the pointer off the text until the heading is centered.
      await page.mouse.move(1, 1);
      await expect(async () => {
        await target.evaluate(async (el) => {
          el.scrollIntoView({ block: "center", behavior: "instant" });
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
        });
        await expect(target).toBeInViewport({ ratio: 1, timeout: 500 });
        await expect(target.locator("canvas")).toHaveAttribute("width", "0", {
          timeout: 1500,
        });
      }).toPass({ timeout: 8000 });
    }
    const ink = target.locator("[data-phrase]");
    const canvas = target.locator("canvas");
    await expect(target).toHaveAttribute("data-ready", "");
    await expect(canvas).toHaveAttribute("width", "0");
    const before = await target.boundingBox();
    await target.hover();
    await expect(ink).not.toHaveCSS("mask-image", "none");
    await expect
      .poll(() =>
        canvas.evaluate((c: HTMLCanvasElement) => {
          if (!c.width) return false;
          return c
            .getContext("2d")!
            .getImageData(0, 0, c.width, c.height)
            .data.some((v, i) => i % 4 === 3 && v > 0);
        }),
      )
      .toBe(true);
    await page.mouse.move(5, 500);
    await expect(ink).toHaveCSS("mask-image", "none");
    await expect(canvas).toHaveAttribute("width", "0");
    expect((await target.boundingBox())?.height).toBe(before?.height);
  }
  await heading.hover();
  await expect(heading.locator("[data-phrase]")).not.toHaveCSS(
    "mask-image",
    "none",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(heading.locator("[data-phrase]")).toHaveCSS(
    "mask-image",
    "none",
  );
  await page.mouse.move(6, 500);
  await heading.hover();
  await expect(heading.locator("[data-phrase]")).toHaveCSS(
    "mask-image",
    "none",
  );
});

test("recognition gallery opens the certificate, zooms and restores keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/en#recognition");
  const scan = page.locator('#recognition a[href$="certificate.webp"]');
  await scan.press("Enter");
  const viewer = page.locator(".recognition-viewer");
  await expect(viewer).toBeVisible();
  await expect(viewer.locator(".pswp__counter")).toHaveText("2 / 4");
  await viewer.getByRole("button", { name: "Toggle zoom" }).click();
  await expect(viewer).toHaveClass(/pswp--zoomed-in/);
  await page.keyboard.press("z");
  await expect(viewer).not.toHaveClass(/pswp--zoomed-in/);
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator(".pswp__counter")).toHaveText("3 / 4");
  await viewer.locator(".pswp__filmstrip button").first().click();
  await expect(viewer.locator(".pswp__counter")).toHaveText("1 / 4");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(scan).toBeFocused();
  expect(page.context().pages()).toHaveLength(1);
});

test.describe("touch gallery", () => {
  test.use({ hasTouch: true, reducedMotion: "no-preference" });
  test("swipes between Khmer event photos and closes in place", async ({
    page,
  }) => {
    await page.goto("/km#recognition");
    const cover = page.locator("#recognition article a").first();
    await cover.tap();
    const viewer = page.locator(".recognition-viewer");
    await expect(viewer.locator(".pswp__counter")).toHaveText("1 / 4");
    // Adjacent slides mount when the opening animation finishes and gestures bind.
    await expect(viewer.locator(".pswp__zoom-wrap")).toHaveCount(3);
    const cdp = await page.context().newCDPSession(page);
    for (let x = 310; x >= 70; x -= 30) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: x === 310 ? "touchStart" : "touchMove",
        touchPoints: [{ x, y: 405 }],
      });
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(viewer.locator(".pswp__counter")).toHaveText("2 / 4");
    await viewer.locator(".pswp__filmstrip button").nth(2).tap();
    await expect(viewer.locator(".pswp__counter")).toHaveText("3 / 4");
    const team = viewer
      .locator(
        '.pswp__item[aria-hidden="false"] img[src$="francotech-team.jpg"]',
      )
      .last();
    await expect
      .poll(() => team.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBe(2048);
    await viewer.getByRole("button", { name: "បិទវិចិត្រសាល" }).tap();
    await expect(viewer).toHaveCount(0);
    await expect(cover).toBeInViewport();
  });
});

test("technology rows pause together on hover and resume on leave", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/en#skills");
  const frame = page.locator("#skills .technology-frame");
  await expect(frame.locator("[data-draggable]")).toBeAttached();
  const track = frame.locator(".marquee-track").first();
  await frame.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(track).toHaveCSS("animation-duration", "60s");
  await frame.locator(".technology-row").first().hover();
  const rates = () =>
    frame
      .locator(".marquee-track")
      .evaluateAll((els) =>
        els.map((el) => el.getAnimations()[0]?.playbackRate),
      );
  await expect.poll(rates).toEqual([0, 0, 0]);
  await frame.locator(".technology-row").last().hover();
  expect(await rates()).toEqual([0, 0, 0]);
  await page.mouse.move(1, 1);
  await expect.poll(rates).toEqual([1, 1, 1]);
  await expect(
    frame
      .locator("li")
      .filter({ hasText: "TypeScript" })
      .first()
      .locator("svg"),
  ).toHaveCSS("color", "rgb(49, 120, 198)");

  await expect(frame.locator("button")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(track).toHaveCSS("animation-name", "none");
  await expect(frame.locator("li:visible")).toHaveCount(
    skillGroups.flatMap((group) => group.skills).length,
  );
});

test("technology drag follows the pointer, glides and resumes under the mouse", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/en#skills");
  const row = page.locator("#skills [data-draggable] .technology-row").first();
  await row.hover();
  const track = row.locator(".marquee-track");
  const rate = () =>
    track.evaluate((el) => el.getAnimations()[0]?.playbackRate);
  await expect.poll(rate).toBe(0);
  const phase = () =>
    track.evaluate(
      (el) =>
        (Number(el.getAnimations()[0].currentTime) *
          el.getBoundingClientRect().width) /
        120000,
    );
  const width = await track.evaluate(
    (el) => el.getBoundingClientRect().width / 2,
  );
  const before = await phase();
  const box = (await row.boundingBox())!;
  // Use Chromium's input clock so a slow CI round trip cannot turn a flick
  // into a hold. The browser still hit-tests and captures the real pointer.
  const cdp = await page.context().newCDPSession(page);
  // Move 20px per 16ms frame, then release 8ms after the final move.
  let timestamp = Date.now() - 200;
  const mouse = (
    type: "mousePressed" | "mouseMoved" | "mouseReleased",
    distance: number,
  ) => {
    if (type === "mouseMoved") timestamp += 16;
    if (type === "mouseReleased") timestamp += 8;
    return cdp.send("Input.dispatchMouseEvent", {
      type,
      x: box.x + box.width / 2 - distance,
      y: box.y + box.height / 2,
      button: "left",
      buttons: type === "mouseReleased" ? 0 : 1,
      clickCount: type === "mouseMoved" ? 0 : 1,
      timestamp: timestamp / 1000,
    });
  };
  await mouse("mousePressed", 0);
  for (let dx = 20; dx <= 180; dx += 20) await mouse("mouseMoved", dx);
  const dragged = await phase();
  expect((before - dragged + width) % width).toBeCloseTo(180, 0);
  const flick = 60;
  for (let dx = 20; dx <= flick; dx += 20) await mouse("mouseMoved", 180 + dx);
  await mouse("mouseReleased", 180 + flick);
  await cdp.detach();
  await expect
    .poll(
      async () =>
        ((dragged - (await phase()) + 1.5 * width) % width) - width / 2,
    )
    .toBeGreaterThan(flick + 10);
  await expect.poll(rate).toBe(1);
  await expect(
    page.locator("#skills").getByText("Nest.js", { exact: true }).first(),
  ).toBeVisible();
});

test.describe("touch technology marquee", () => {
  test.use({ hasTouch: true, reducedMotion: "no-preference" });
  test("swiping right moves the reverse row and returns to automatic playback", async ({
    page,
  }) => {
    await page.goto("/en#skills");
    // Raw CDP input bypasses Playwright's actionability checks. Wait for the
    // drag listeners and a stable hit target before sampling the animation.
    const region = page.locator("#skills [data-draggable]");
    const row = region.locator(".technology-row").nth(1);
    await row.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const track = row.locator(".marquee-track");
    const cdp = await page.context().newCDPSession(page);
    await row.tap({ trial: true });
    const box = (await row.boundingBox())!;
    const x = Math.round(box.x + (box.width - 240) / 2);
    const y = box.y + box.height / 2;
    const phase = () =>
      track.evaluate((el) => Number(el.getAnimations()[0].currentTime));
    const before = await phase();
    for (let offset = 0; offset <= 240; offset += 24) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: offset === 0 ? "touchStart" : "touchMove",
        touchPoints: [{ x: x + offset, y }],
      });
    }
    await expect(region).toHaveAttribute("data-dragging", "");
    // Signed distance around the loop keeps forward autoplay near zero.
    const moved = ((before - (await phase()) + 90000) % 60000) - 30000;
    expect(moved).toBeGreaterThan(2000);
    expect(moved).toBeLessThan(12000);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => track.evaluate((el) => el.getAnimations()[0].playbackRate))
      .toBe(1);

    const top = await page.evaluate(() => scrollY);
    for (let offset = 0; offset <= 150; offset += 15) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: offset === 0 ? "touchStart" : "touchMove",
        touchPoints: [{ x: x + 120, y: y - offset }],
      });
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(top + 30);
  });
});

test("the showreel keeps playback controls inside the film dialog", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  const reel = page.locator("#showreel");
  const film = reel.locator("dialog video[controls]");
  await expect(film).not.toHaveAttribute("poster");
  const play = reel.getByRole("button", { name: /Play the .*showreel/ });
  await play.scrollIntoViewIfNeeded();
  await expect(reel.locator("video[loop]")).toBeVisible();
  await expect(reel.locator('[data-section-mascot="showreel"]')).toBeVisible();
  await expect(
    reel.getByRole("button").and(page.locator(":not([data-section-mascot])")),
  ).toHaveCount(1);
  await expect(reel.locator("video[loop]")).not.toHaveAttribute("controls");
  await play.click();
  await expect(film).toBeVisible();
  await reel.getByRole("button", { name: "Close video" }).click();
  await expect(film).toBeHidden();
});

test("slow upward scrolling reveals the navigation without flickering", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  await expect(page.locator("html")).toHaveClass(/reveal-js/);
  const nav = page.locator("nav.fixed").first();
  await expect(nav).toHaveCSS("transition-property", /translate/);
  await page.evaluate(() => window.scrollTo(0, 650));
  await expect(nav).not.toBeInViewport();
  await page.evaluate(async () => {
    for (let i = 0; i < 12; i++) {
      window.scrollBy(0, -2);
      await new Promise(requestAnimationFrame);
    }
  });
  await expect(nav).toBeInViewport({ ratio: 0.95 });
});

test("fast scrolling keeps section positions stable and restores idle motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1360, height: 850 });
  const previews: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/bondeth-studio-preview.mp4"))
      previews.push(request.url());
  });
  await page.goto("/en");
  await expect(page.locator("html")).toHaveClass(/reveal-js/);
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const section = document.querySelector("#contact")!;
    const top = () => section.getBoundingClientRect().top + scrollY;
    const initial = top();
    let fast = false;
    for (let i = 1; i <= 24; i++) {
      window.scrollTo({ top: (initial * i) / 24, behavior: "instant" });
      await new Promise(requestAnimationFrame);
      fast ||= document.documentElement.dataset.scrolling === "fast";
    }
    return { fast, drift: Math.abs(top() - initial) };
  });
  expect(previews).toEqual([]);
  expect(result.fast).toBe(true);
  expect(result.drift).toBeLessThan(10);
  await expect(page.locator("html")).not.toHaveAttribute("data-scrolling");
});
