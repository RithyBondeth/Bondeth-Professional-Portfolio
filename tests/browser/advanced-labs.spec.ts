import { portfolioSource } from "../../features/labs/domain/rag-retrieval";
import { khmerSentences } from "../../features/labs/lib/khmer-speech";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const labs = [
  "structured-output",
  "llm-evals",
  "rag-retrieval",
  "semantic-search",
  "ai-agent",
  "document-intelligence",
  "voice-ai",
];
for (const lang of ["en", "km"]) {
  test(`labs ${lang} keyboard, accessibility and lazy asset checks`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({
      width: lang === "km" ? 390 : 1280,
      height: 850,
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const assets: string[] = [];
    page.on("request", (req) => {
      if (/lab-runtime|huggingface\.co/.test(req.url())) assets.push(req.url());
    });
    for (const lab of labs) {
      await page.goto("/" + lang + "/labs/" + lab);
      await expect(page.getByRole("scrollbar")).toBeVisible();
      const button = page.getByRole("button", {
        name: lang === "en" ? /Run settings/ : /ការកំណត់ដំណើរការ/,
      });
      await button.press("Enter");
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await expect.soft(page.locator("main"), lab).toBeVisible();
      await expect(page.locator("main")).not.toContainText(
        /OpenAI|DeepSeek|gpt-5|estimated cost/i,
      );
      expect
        .soft(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          lab,
        )
        .toBe(true);
      const report = await new AxeBuilder({ page })
        .include('[data-tile-content="lab"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect
        .soft(
          report.violations.map((v) => [
            v.id,
            ...v.nodes.map((n) => n.target.join(" ")),
          ]),
          lab,
        )
        .toEqual([]);
    }
    expect(assets).toEqual([]);
  });
}
test("labs schema repair, leaderboard regression and approval gate", async ({
  page,
}) => {
  await page.goto("/en/labs/structured-output");
  await page.getByText("Custom JSON schema", { exact: true }).click();
  await page.getByRole("button", { name: "Repair and validate" }).click();
  await expect(page.getByText(/Invalid syntax → repaired/)).toBeVisible();
  await expect(page.getByText(/Field accuracy · 2\/3/)).toBeVisible();
  await page.goto("/en/labs/llm-evals");
  await page.getByText("Custom dataset and leaderboard").click();
  const score = page.getByRole("button", { name: /Score dataset/ });
  await score.click();
  await page.getByText("Set regression baseline").click();
  const raw = page.getByLabel("Dataset JSON");
  await raw.fill(
    (await raw.inputValue()).replace("Database search", "Database"),
  );
  await score.click();
  await expect(page.getByText(/Δ -25/)).toBeVisible();
  await page.goto("/en/labs/ai-agent");
  await page.getByText("Plan and approval").click();
  await page.getByLabel("Step limit").press("Home");
  await page.getByLabel("Review before execution").check();
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText("0/10", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Approve and run" }).click();
  await expect(page.getByText("Stopped at the selected step.")).toBeVisible();
});
test("labs OCR and multi-file answers keep source numbers and table cells", async ({
  page,
}) => {
  await page.setContent(
    '<div style="font:bold 56px Arial;background:white;padding:45px;width:730px">Invoice 12345</div>',
  );
  const image = await page.locator("div").screenshot();
  await page.goto("/en/labs/document-intelligence");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  await page.locator("form input[type=file]").setInputFiles([
    { name: "invoice.png", mimeType: "image/png", buffer: image },
    {
      name: "price.csv",
      mimeType: "text/csv",
      buffer: Buffer.from('Item,Price\n"Rice, brown",5000 រៀល'),
    },
  ]);
  await expect(page.locator("form textarea")).toHaveValue(/Invoice 12345/, {
    timeout: 20000,
  });
  await page.getByLabel("Question or focus keywords").fill("Rice");
  await page.getByRole("button", { name: "Analyze document" }).click();
  await expect(page.getByRole("cell", { name: "Rice, brown" })).toBeVisible();
  await expect(page.locator(".technical-palette li").first()).toContainText(
    "[2]",
  );
  await page.getByText("View source").click();
  await expect(page.locator("details mark")).toBeVisible();
});
test("labs embeddings rerank locally, clear stale scores and measure relevance", async ({
  page,
}) => {
  await page.route("**/lab-embeddings.js", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "self.onmessage=({data})=>self.postMessage({vectors:data.map((_,i)=>Array.from({length:384},(_,j)=>Number(j===(i===0||i===2?0:1))))})",
    }),
  );
  for (const lab of ["semantic-search", "rag-retrieval"]) {
    await page.goto("/en/labs/" + lab);
    await page.getByText("Multilingual embeddings and relevance").click();
    await page.getByText("Compute E5 embeddings").click();
    await expect(page.getByText(/384D/)).toBeVisible();
    await page.locator("details ol input[type=checkbox]").first().check();
    await expect(page.getByText(/Reciprocal rank 1.00/)).toBeVisible();
    await page.locator("form textarea").first().fill("different");
    await expect(page.getByText(/384D/)).toHaveCount(0);
  }
});

test("labs Khmer voice transcribes interim words, stops on silence and interrupts playback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", {
      value: class {
        interimResults = false;
        continuous = false;
        onresult?: (event: unknown) => void;
        start() {
          if (this.interimResults && this.continuous) {
            this.onresult?.({ results: [[{ transcript: "ការ" }]] });
            setTimeout(
              () =>
                this.onresult?.({ results: [[{ transcript: "ការសិក្សា" }]] }),
              200,
            );
          }
        }
        abort() {
          document.body.dataset.stopped = "yes";
        }
      },
    });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class {},
    });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [{ lang: "km-KH", name: "Khmer test voice" }],
        speak: (u: SpeechSynthesisUtterance) => {
          document.body.dataset.reading = "yes";
          u.onstart?.(new Event("start") as SpeechSynthesisEvent);
        },
        cancel: () => {
          delete document.body.dataset.reading;
        },
      },
    });
  });
  await page.goto("/km/labs/voice-ai");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  const mic = page.getByRole("button", { name: /ចាប់ផ្ដើមនិយាយ/ });
  await mic.click();
  await expect(page.locator("form textarea")).toHaveValue("ការសិក្សា");
  await expect(page.locator("body")).toHaveAttribute("data-stopped", "yes");
  await page.getByRole("button", { name: "ស្វែងរកចម្លើយ" }).click();
  await page.getByRole("button", { name: "អានចម្លើយ" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-reading", "yes");
  await mic.click();
  await expect(page.locator("body")).not.toHaveAttribute("data-reading", "yes");
});
for (const lang of ["en", "km"]) {
  test(
    lang + " archived demos return to the advanced catalog",
    async ({ page }) => {
      for (const slug of ["ai-guardrails", "prompt-playground"]) {
        await page.goto("/" + lang + "/labs/" + slug);
        await expect(page).toHaveURL(new RegExp("/" + lang + "/labs$"));
        await expect(page.locator("main article")).toHaveCount(labs.length);
        await expect(page.locator('main a[href$="/' + slug + '"]')).toHaveCount(
          0,
        );
      }
    },
  );
}

test("Semantic Search cover follows pointer, keyboard and reduced motion on both surfaces", async ({
  page,
}) => {
  for (const path of ["/en/labs", "/km"]) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const cover = page.locator("[data-semantic-cover]");
    const card = page.locator("article").filter({ has: cover }).last();
    const lens = cover
      .locator("g")
      .filter({ has: page.locator('circle[r="59"]') });
    await expect(cover).toBeVisible();
    await cover.scrollIntoViewIfNeeded();
    await card.hover();
    await expect(lens).not.toHaveCSS("transform", "none");
    await page.mouse.move(0, 0);
    await expect(lens).toHaveCSS("transform", "none");
    await card.locator('a[href$="/labs/semantic-search"]').focus();
    await expect(lens).not.toHaveCSS("transform", "none");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(lens).toHaveCSS("transform", "none");
    await expect(cover).toHaveAttribute("aria-hidden", "true");
  }
});

test("Khmer voice keeps the final transcript and uses a local clip when no system voice matches", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", {
      value: class {
        onresult?: (e: unknown) => void;
        onend?: () => void;
        start() {
          this.onresult?.({ results: [[{ transcript: "តើគាត់" }]] });
        }
        stop() {
          this.onresult?.({
            results: [[{ transcript: "តើគាត់បានសិក្សានៅទីណា" }]],
          });
          this.onend?.();
        }
        abort() {}
      },
    });
    Object.defineProperty(window, "speechSynthesis", {
      value: { getVoices: () => [{ lang: "en-US" }] },
    });
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.muted = true;
      this.addEventListener("playing", () => {
        document.body.dataset.voice = this.src;
      });
      this.addEventListener("pause", () => {
        delete document.body.dataset.voice;
      });
      return original.call(this);
    };
  });
  await page.goto("/km/labs/voice-ai");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  const mic = page.locator("main form button").first();
  await mic.click();
  await mic.click();
  await expect(page.locator("main form textarea")).toHaveValue(
    "តើគាត់បានសិក្សានៅទីណា",
  );
  await page.getByRole("button", { name: "ស្វែងរកចម្លើយ" }).click();
  await page.getByRole("button", { name: "អានចម្លើយ" }).click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-voice",
    /voice\/km\/education\.mp3$/,
  );
  await mic.click();
  await expect(page.locator("body")).not.toHaveAttribute("data-voice", /.+/);
});

test("Khmer voice splits long replies and skips citations", () => {
  expect(khmerSentences("គាត់ប្រើ AI។ [khmer-profile] នៅ Phnom Penh។")).toEqual(
    ["គាត់ប្រើ អេ អាយ។", "នៅ ភ្នំពេញ។"],
  );
  const text = "ភ្នំពេញ".repeat(55);
  const parts = khmerSentences(text);
  expect(parts.join("")).toBe(text);
  expect(parts.every((part) => part.length <= 150)).toBe(true);
});

test("dynamic Khmer voice loads on demand without a device voice", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: { getVoices: () => [] },
    });
  });
  const source = portfolioSource("khmer-profile")!;
  const answer = "គាត់រស់នៅរាជធានីភ្នំពេញ។ [khmer-profile]";
  await page.route("**/api/labs/ai-agent", (route) =>
    route.fulfill({
      json: {
        query: "location",
        matches: [{ id: source.id, title: source.title, score: 1 }],
        sources: [source],
        answer,
        stages: [{ action: "answer", endMs: 1 }],
      },
    }),
  );
  let loads = 0;
  await page.route("**/voice/km/synthesize.mjs", (route) => {
    loads++;
    return route.fulfill({
      contentType: "application/javascript",
      body: `
      self.onmessage=async({data})=>{
        if(data.length!==1 || data[0]!=="គាត់រស់នៅរាជធានីភ្នំពេញ។") return self.postMessage({error:true});
        self.postMessage({progress:42});
        const clip=await (await fetch('/voice/km/silence.wav')).blob();
        setTimeout(()=>self.postMessage({clip,last:true}),500);
      }`,
    });
  });
  await page.goto("/km/labs/voice-ai");
  await page.getByRole("scrollbar").waitFor();
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.locator("form textarea").fill("តើគាត់រស់នៅទីក្រុងណា?");
  await button("ម៉ូដែលផ្ទាល់").click();
  await button("ដំណើរការ AI ផ្ទាល់").click();
  await expect(page.locator(".technical-palette")).toContainText(answer);
  expect(loads).toBe(0);
  const read = button("អានចម្លើយ");
  await read.click();
  await expect(page.locator(".technical-palette")).toContainText("42%");
  await button("បញ្ឈប់").click();
  await expect(read).toBeVisible();
  await read.click();
  await expect(page.locator(".technical-palette")).toContainText("សំឡេងដំបូង");
  await expect(read).toBeVisible();
});
