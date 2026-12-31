import { experimentCopy } from "../../features/labs/components/experiment-copy";
import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { getDictionary } from "../../shared/i18n";

for (const lang of ["en", "km"] as const) {
  const { playground, evals, rag } = getDictionary(lang).labs;
  test.describe(`${lang} labs`, () => {
    test.use({
      reducedMotion: "reduce",
      viewport: { width: lang === "en" ? 1280 : 390, height: 850 },
    });
    test.afterEach(async ({ page }) => {
      expect(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      ).toBe(true);
    });
    test("evaluate an edited dataset and clear outdated scores", async ({
      page,
    }) => {
      await page.goto(`/${lang}/labs/llm-evals`);
      await page.getByRole("button", { name: "Grounded RAG" }).click();
      await expect(page.getByText(evals.context)).toBeVisible();
      await page
        .locator("#candidate-b")
        .fill("PostgreSQL does not support pgvector [999]");
      await page.getByRole("button", { name: evals.batch }).click();
      await expect(
        page
          .locator(".technical-palette")
          .getByText(evals.average, { exact: false }),
      ).toBeVisible();
      await expect(
        page.getByText(evals.detailLabels["citation-missing"]),
      ).toBeVisible();
      const judge = page.getByRole("button", {
        name: lang === "km" ? "សុំមតិពីម៉ូដែល" : "Get a second opinion",
      });
      if (await judge.count()) {
        await page.route("**/api/labs/llm-evals/judge", (route) =>
          route.fulfill({ json: { winner: "A", reason: "[1]" } }),
        );
        await judge.click();
        await expect(
          page.getByText(evals.judge, { exact: false }),
        ).toBeVisible();
      }
      await page.locator("#candidate-a").fill("new");
      await expect(page.getByText(evals.emptyResults)).toBeVisible();
    });
    test("hybrid retrieves education and respects a keyword-only policy", async ({
      page,
    }) => {
      await page.goto(`/${lang}/labs/rag-retrieval`);
      await expect(page.getByRole("scrollbar")).toBeVisible();
      await page.locator("#retrieval-query").fill("university");
      await expect(page.locator("#retrieval-query")).toHaveValue("university");
      await page.getByRole("button", { name: rag.search, exact: true }).click();
      const citation = page.getByRole("button", { name: /\[education\]/ });
      await expect(citation).toBeVisible();
      const generate = page.getByRole("button", {
        name:
          lang === "km" ? "បង្កើតចម្លើយជាមួយប្រភព" : "Generate a cited answer",
      });
      const hasLive = await generate.count();
      if (hasLive) {
        await page.route("**/api/labs/rag-retrieval/answer", (route) =>
          route.fulfill({
            json: {
              answer: "Computer Science",
              id: "education",
              quote: "He studied Computer Science",
              usage: { model: "mock", tokens: 47, costUsd: 0.00008 },
            },
          }),
        );
        await generate.click();
        await expect(
          page
            .getByRole("status")
            .filter({ hasText: "Computer Science [education]" }),
        ).toBeVisible();
      }
      await page
        .getByRole("button", {
          name: lang === "km" ? "ពាក្យគន្លឹះ" : "Keywords",
          exact: true,
        })
        .click();
      await expect(citation).toHaveCount(0);
      await expect(
        page
          .getByRole("status")
          .filter({ hasText: "Computer Science [education]" }),
      ).toHaveCount(0);
      if (hasLive)
        await expect(
          page.getByRole("article").getByText("$0.000080"),
        ).toBeVisible();
      if (hasLive)
        await expect(
          page
            .getByRole("article")
            .getByText("Computer Science [education]", { exact: false }),
        ).toBeVisible();
    });
    test("rules remain available on provider failure", async ({ page }) => {
      await page.route("**/api/labs/structured-output/model", (route) =>
        route.fulfill({ status: 503, json: { kind: "budget" } }),
      );
      await page.goto(`/${lang}/labs/structured-output`);
      await page
        .getByRole("button", { name: playground.presets[1].label })
        .click();
      const modelButton = page.getByRole("button", {
        name: playground.modeModel,
      });
      if (await modelButton.count()) await modelButton.click();
      await page.getByRole("button", { name: playground.run }).click();
      await expect(
        page.locator(".technical-palette").getByText(playground.accuracy),
      ).toBeVisible();
      if (
        await page.getByRole("button", { name: playground.modeModel }).count()
      )
        await expect(
          page.locator(".technical-palette").getByText(playground.limited),
        ).toBeVisible();
      await expect(page.locator("pre code")).toContainText("សុខា លីម");
      await expect(page.getByText(/4\/4 ·/)).toBeVisible();
      await page.locator("#lab-input").fill("new");
      await expect(page.getByText(playground.emptyOutput)).toBeVisible();
    });
  });
}

for (const lang of ["en", "km"] as const) {
  const { playground, evals } = getDictionary(lang).labs;
  const km = lang === "km";
  const c = experimentCopy[lang];
  const actions = {
    "structured-output": [playground.run, "#lab-input"],
    "rag-retrieval": [
      km ? "រក្សាទុកការកំណត់បច្ចុប្បន្ន" : "Save current policy",
      "#retrieval-top-k",
    ],
    "llm-evals": [evals.run, "#candidate-a"],
    "ai-agent": [c.agentRun, "#agent-goal"],
    "ai-guardrails": [km ? "ពិនិត្យសារ" : "Check message", "form textarea"],
    "semantic-search": [
      km ? "ស្វែងរកតាមន័យ" : "Search by meaning",
      "form textarea:first-of-type",
    ],
    "document-intelligence": [
      km ? "វិភាគឯកសារ" : "Analyze document",
      "form textarea",
    ],
    "voice-ai": [km ? "ស្វែងរកចម្លើយ" : "Get answer", "form textarea"],
    "prompt-playground": [c.preview, "#prompt-input"],
  };
  for (const [lab, [name, selector]] of Object.entries(actions)) {
    test(`${lang} labs ${lab} compares, exports, restores and clears runs`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: km ? 390 : 1280, height: 850 });
      await page.route("**/api/labs/structured-output/model", (route) =>
        route.fulfill({ status: 503, json: { kind: "budget" } }),
      );
      await page.goto(`/${lang}/labs/${lab}`);
      await expect(page.getByRole("scrollbar")).toBeVisible();
      const panel = page.getByRole("region", {
        name: km ? "ប្រវត្តិដំណើរការ" : "Run history",
      });
      const run = page.getByRole("button", { name, exact: true });
      const input = page.locator(selector).first();
      if (lab === "ai-guardrails") await input.fill("Sample message");
      const original = await input.inputValue();
      await run.click();
      await expect(panel.getByText("1/10", { exact: true })).toBeVisible();
      if (lab === "rag-retrieval") await input.press("ArrowRight");
      else await input.fill("changed");
      await run.click();
      await expect(panel.getByText("2/10", { exact: true })).toBeVisible();
      await panel.getByRole("combobox").last().selectOption("1");
      await expect(panel.getByRole("article")).toHaveCount(2);
      await panel.locator("summary").first().click();
      await expect(panel.locator("pre").first()).toBeVisible();
      expect(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      ).toBe(true);
      const downloading = page.waitForEvent("download");
      await panel.getByRole("button", { name: /JSON/ }).click();
      const download = await downloading;
      const parsed = JSON.parse(await readFile(await download.path(), "utf8"));
      expect(parsed).toMatchObject({
        version: 1,
        lang,
        lab,
        runs: [{ id: 2 }, { id: 1 }],
      });
      expect(parsed.runs[0].inputs).not.toEqual(parsed.runs[1].inputs);
      expect(parsed.runs[0].stages.length).toBeGreaterThan(1);
      await panel.getByRole("article").last().getByRole("button").click();
      await expect(input).toHaveValue(original);
      await expect(panel.getByText("2/10", { exact: true })).toBeVisible();
      await panel
        .getByRole("button", { name: km ? "សម្អាតប្រវត្តិ" : "Clear history" })
        .click();
      await expect(panel.getByRole("article")).toHaveCount(0);
    });
  }
}

test("labs keep ten snapshots in memory and forget them on reload", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/labs/rag-retrieval");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  const panel = page.getByRole("region", { name: "Run history" });
  const save = page.getByRole("button", { name: "Save current policy" });
  for (let i = 0; i < 11; i++) await save.click();
  const options = panel.getByRole("combobox").first().locator("option");
  await expect(options).toHaveCount(10);
  await expect(options.first()).toHaveAttribute("value", "11");
  await expect(options.last()).toHaveAttribute("value", "2");
  await page.reload();
  await expect(panel.getByText("0/10", { exact: true })).toBeVisible();
  await expect(panel.getByRole("combobox")).toHaveCount(0);
});

for (const lang of ["en", "km"] as const) {
  const c = experimentCopy[lang];
  test(`${lang} labs agent and prompt controls handle local experiments and provider outages`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({
      width: lang === "km" ? 390 : 1280,
      height: 850,
    });
    await page.goto(`/${lang}/labs`);
    for (const slug of [
      "ai-agent",
      "prompt-playground",
      "voice-ai",
      "semantic-search",
      "document-intelligence",
      "ai-guardrails",
    ])
      await expect(
        page.locator(`main a[href="/${lang}/labs/${slug}"]`),
      ).toBeVisible();
    await page.goto(`/${lang}/labs/ai-agent`);
    await expect(page.getByRole("scrollbar")).toBeVisible();
    const live = page.getByRole("button", { name: c.live, exact: true });
    const agent = page.getByRole("button", { name: c.agentRun });
    const report = page.locator(".technical-palette");
    await agent.click();
    await expect(report).toContainText("Techo Scholar");
    await page.getByRole("button", { name: c.agentPresets[2][0] }).click();
    await agent.click();
    await expect(report).toContainText(c.empty);
    if (await live.count()) {
      await page.route("**/api/labs/ai-agent", (route) =>
        route.fulfill({ status: 503, json: { kind: "budget" } }),
      );
      await live.click();
      await agent.click();
      await expect(report).toContainText(c.fallback);
    }
    await page.goto(`/${lang}/labs/prompt-playground`);
    await expect(page.getByRole("scrollbar")).toBeVisible();
    const preview = page.getByRole("button", { name: c.preview, exact: true });
    await page.locator("#template-A").fill("invalid");
    await expect(preview).toBeDisabled();
    await page.locator("#template-A").fill("A {{input}}");
    await page.locator("#prompt-input").fill("សួស្ដី $&");
    await preview.click();
    await expect(report).toContainText("A សួស្ដី $&");
    if (await live.count()) {
      await page.route("**/api/labs/prompt-playground", (route) =>
        route.request().postDataJSON().template.startsWith("A ")
          ? route.fulfill({
              json: {
                text: "response A",
                usage: { model: "test", tokens: 17, costUsd: null },
                truncated: false,
              },
            })
          : route.fulfill({ status: 429, json: { kind: "rate" } }),
      );
      await live.click();
      await page.getByRole("button", { name: c.generate }).click();
      await expect(report).toContainText("response A");
      await expect(report).toContainText(c.limited);
    }
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
  });
}

test("labs document importer reads PDFs, Khmer text and rejects an unsupported file", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent("<p>Invoice 2026-10-12 USD 1300</p>");
  const pdf = await page.pdf();
  await page.goto("/en/labs/document-intelligence");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  const file = page.locator("input[type=file]");
  const input = page.locator("form textarea");
  await file.setInputFiles({
    name: "test.pdf",
    mimeType: "application/pdf",
    buffer: pdf,
  });
  await expect(input).toHaveValue(/Invoice 2026-10-12/, { timeout: 12000 });
  await page.getByRole("button", { name: "Analyze document" }).click();
  await expect(page.locator(".technical-palette")).toContainText("USD 1300");
  await file.setInputFiles({
    name: "note.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("ថវិកា ៥០០០ រៀល"),
  });
  await expect(input).toHaveValue("ថវិកា ៥០០០ រៀល");
  await file.setInputFiles({
    name: "bad.exe",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("foo"),
  });
  await expect(page.locator("form [role=alert]")).toBeVisible();
  await expect(input).toHaveValue("ថវិកា ៥០០០ រៀល");
});
test("labs guardrails keep matched values out of saved experiments", async ({
  page,
}) => {
  await page.goto("/en/labs/ai-guardrails");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  await page.getByRole("button", { name: "Check message" }).click();
  const panel = page.getByRole("region", { name: "Run history" });
  await panel.locator("summary").click();
  await expect(panel.locator("pre")).not.toContainText("sokha@example.com");
  await expect(panel.locator("pre")).toContainText("[EMAIL]");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Check message" }).click();
  await expect(page.locator(".technical-palette")).toContainText("Block");
});
test("labs Voice AI accepts browser dictation and supports stopping playback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechRecognition", {
      value: class {
        lang = "";
        onresult?: (value: unknown) => void;
        onend?: () => void;
        start() {
          this.onresult?.({
            results: [[{ transcript: this.lang + " education" }]],
          });
          this.onend?.();
        }
        abort() {}
      },
    });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [],
        speak: (u: SpeechSynthesisUtterance) => {
          document.body.dataset.spoken = u.lang;
        },
        cancel: () => {
          delete document.body.dataset.spoken;
        },
      },
    });
  });
  await page.goto("/km/labs/voice-ai");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  await page.getByRole("button", { name: /ចាប់ផ្ដើមនិយាយ/ }).click();
  await expect(page.locator("form textarea")).toHaveValue("km-KH education");
  await page.getByRole("button", { name: "ស្វែងរកចម្លើយ" }).click();
  await page.getByRole("button", { name: "អានចម្លើយ" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-spoken", "km-KH");
  await page.locator(".technical-palette button").click();
  await expect(page.locator("body")).not.toHaveAttribute(
    "data-spoken",
    "km-KH",
  );
});

test("labs count identical zero-temperature prompts once", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/labs/prompt-playground", (route) => {
    calls++;
    return route.fulfill({
      headers: {
        "X-Lab-Calls": "1",
        "X-Lab-Tokens": "30",
        "X-Lab-Cost-USD": "0.00004",
      },
      json: {
        text: "Example response",
        usage: { model: "mock", tokens: 30, costUsd: 0.00004 },
        truncated: false,
      },
    });
  });
  await page.goto("/en/labs/prompt-playground");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  const live = page.getByRole("button", { name: "Live model", exact: true });
  test.skip(!(await live.count()), "Live controls disabled at build time");
  await live.click();
  await page
    .locator("#template-B")
    .fill(await page.locator("#template-A").inputValue());
  await page.locator('form input[type="range"]').first().press("Home");
  await page.getByRole("button", { name: "Generate both responses" }).click();
  await expect(page.getByText("Example response", { exact: true })).toHaveCount(
    2,
  );
  await expect(
    page.locator("article").getByText(/Identical prompts at temperature zero/),
  ).toBeVisible();
  expect(calls).toBe(1);
  const totals = page.getByText("Page metrics").locator("..").locator("dl");
  await expect(
    totals.getByText("Model calls").locator("..").locator("dd"),
  ).toHaveText("1");
  await expect(totals).toContainText("$0.000040");
  await page.getByRole("button", { name: "Run settings" }).click();
  await page.getByRole("checkbox", { name: /Reuse matching/ }).check();
  const generate = page.getByRole("button", {
    name: "Generate both responses",
  });
  await generate.click();
  await expect(page.getByText("2/10", { exact: true })).toBeVisible();
  await generate.click();
  await expect(page.getByText("3/10", { exact: true })).toBeVisible();
  expect(calls).toBe(2);
  await expect(
    totals.getByText("Cache hits").locator("..").locator("dd"),
  ).toHaveText("1");
  await expect(totals).toContainText("$0.000080");
  await expect(page.getByText("New cost").locator("..")).toContainText(
    "$0.000000",
  );
  await page.getByRole("button", { name: "Clear history" }).click();
  await generate.click();
  await expect(page.getByText("1/10", { exact: true })).toBeVisible();
  expect(calls).toBe(3);
});

for (const km of [false, true]) {
  test(`labs ${km ? "km" : "en"} save, reload, import, compare and delete versions`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: km ? 390 : 1280, height: 850 });
    await page.goto(
      km ? "/km/labs/semantic-search" : "/en/labs/semantic-search",
    );
    await expect(page.getByRole("scrollbar")).toBeVisible();
    const button = (name: string) => page.getByRole("button", { name });
    const library = button(km ? "កំណែដែលបានរក្សាទុក" : "Saved versions");
    const query = page.locator("form textarea").first();
    const run = button(km ? "ស្វែងរកតាមន័យ" : "Search by meaning");
    const name = page.getByRole("textbox", {
      name: km ? "ឈ្មោះការសាកល្បង" : "Experiment name",
    });
    const save = button(km ? "រក្សាទុកកំណែ" : "Save version");
    const panel = page.getByRole("region", {
      name: km ? "ប្រវត្តិដំណើរការ" : "Run history",
    });
    await button(km ? "ការកំណត់ដំណើរការ" : "Run settings").click();
    await panel.getByRole("checkbox").check();
    await query.fill("banking private");
    await run.click();
    await run.click();
    await expect(
      panel
        .locator("dl")
        .first()
        .getByText(km ? "ការប្រើលទ្ធផលដដែល" : "Cache hits")
        .locator("..")
        .locator("dd"),
    ).toHaveText("1");
    await library.click();
    await name.fill("Demo");
    await save.click();
    await expect(panel).toContainText("Demo · v1");
    await save.click();
    await expect(panel).toContainText("Demo · v2");
    const wait = page.waitForEvent("download");
    await button(km ? "ចែករំលែកតែការកំណត់" : "Export settings only").click();
    const data = await readFile(await (await wait).path(), "utf8");
    expect(data).not.toContain("banking private");
    expect(data).not.toContain("digital wallet");
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await page.reload();
    await expect(page.getByRole("scrollbar")).toBeVisible();
    await library.click();
    const load = button(km ? "បន្ថែមទៅប្រវត្តិ" : "Load into history");
    await expect(load).toHaveCount(2);
    await load.first().click();
    await panel.getByRole("article").getByRole("button").click();
    await expect(query).toHaveValue("banking private");
    await library.click();
    const upload = panel.locator("input[type=file]");
    const file = {
      name: "settings.json",
      mimeType: "application/json",
      buffer: Buffer.from(data),
    };
    await upload.setInputFiles({
      ...file,
      buffer: Buffer.from(data.replace("semantic-search", "voice-ai")),
    });
    await expect(panel.getByRole("status").last()).toContainText(
      km ? "មិនត្រឹមត្រូវ" : "Invalid file",
    );
    await expect(query).toHaveValue("banking private");
    await upload.setInputFiles(file);
    await expect(query).toHaveValue("");
    await button(km ? "លុប" : "Delete")
      .first()
      .click();
    await button(km ? "បញ្ជាក់ការលុប" : "Confirm deletion").click();
    await expect(load).toHaveCount(1);
  });
}

test("labs keep independent prompt variants separate and never reuse malformed replies", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/labs/prompt-playground", (route) => {
    const call = ++calls;
    return route.fulfill({
      headers: { "X-Lab-Calls": "1" },
      json:
        call === 1
          ? { text: 0 }
          : {
              text: "Result " + call,
              usage: { model: "fixture", tokens: 1, costUsd: null },
            },
    });
  });
  await page.goto("/en/labs/prompt-playground");
  await expect(page.getByRole("scrollbar")).toBeVisible();
  const live = page.getByRole("button", { name: "Live model", exact: true });
  test.skip(!(await live.count()), "Live controls disabled at build time");
  await live.click();
  await page
    .locator("#template-B")
    .fill(await page.locator("#template-A").inputValue());
  await page.getByRole("button", { name: "Run settings" }).click();
  await page.getByRole("checkbox", { name: /Reuse matching/ }).check();
  for (let i = 1; i <= 3; i++) {
    await page.getByRole("button", { name: "Generate both responses" }).click();
    await expect(page.getByText(i + "/10", { exact: true })).toBeVisible();
    expect(calls).toBe(i === 1 ? 2 : 3);
  }
  for (const n of [2, 3])
    await expect(page.getByText("Result " + n, { exact: true })).toBeVisible();
});

for (const lang of ["km", "en"]) {
  test(
    lang + " labs optional explanations keep private fields local",
    async ({ page }) => {
      const km = lang === "km";
      const requests: Record<string, unknown>[] = [];
      await page.route("**/api/labs/review", (route) => {
        requests.push(route.request().postDataJSON());
        return route.fulfill({
          json: {
            explanation: "Review OK",
            usage: { model: "deepseek-flash", tokens: 10, costUsd: null },
          },
          headers: {
            "X-Lab-Provider": "OpenAI, DeepSeek",
            "X-Lab-Fallbacks": "1",
          },
        });
      });
      for (const [lab, label] of [
        ["ai-guardrails", km ? "ពិនិត្យសារ" : "Check message"],
        ["semantic-search", km ? "ស្វែងរកតាមន័យ" : "Search by meaning"],
        ["document-intelligence", km ? "វិភាគឯកសារ" : "Analyze document"],
      ]) {
        await page.goto("/" + lang + "/labs/" + lab);
        await expect(page.getByRole("scrollbar")).toBeVisible();
        await page.getByRole("button", { name: label, exact: true }).click();
        const explain = page.getByRole("button", {
          name: km ? "សុំការពន្យល់ពី AI" : "Get AI explanation",
        });
        if (
          (await explain.count()) === 0 &&
          !(await page.getByText("OpenAI", { exact: false }).count())
        )
          test.skip(true, "No AI service configured");
        expect(requests).toHaveLength(0);
        await explain.click();
        await expect(page.locator(".technical-palette")).toContainText(
          "Review OK",
        );
        expect(requests).toHaveLength(1);
        const data = requests.pop()!;
        expect(data.lang).toBe(lang);
        expect(data.lab).toBe(lab);
        expect(data).not.toHaveProperty("text");
        if (lab === "ai-guardrails")
          expect(Object.keys(data).sort()).toEqual([
            "decision",
            "lab",
            "lang",
            "risk",
            "rules",
          ]);
        else expect((data.passages as string[]).length).toBeLessThanOrEqual(3);
      }
    },
  );
}
