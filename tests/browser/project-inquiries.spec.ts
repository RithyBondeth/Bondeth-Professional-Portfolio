import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

test("process and service links work in Khmer", async ({ page }) => {
  await page.goto("/km#process");
  const process = page.locator("#process");
  await process.locator("button").last().press("Enter");
  await expect(process.locator("[aria-live]")).toContainText("05 / 05");
  await page.locator('#services a[href*="service=desktop"]').click();
  await expect(page.locator("#contact input[name=projectType]")).toHaveValue(
    "កម្មវិធីកុំព្យូទ័រ",
  );
  await expect(page.locator("#contact")).toBeInViewport();
});
test("case studies carry their service to the form", async ({ page }) => {
  await page.goto("/en/projects/bondex-buddy");
  await page.locator('main a[href*="service=desktop"]').click();
  await expect(page.locator("#contact input[name=projectType]")).toHaveValue(
    "Desktop application",
  );
  await expect(page.locator("#contact")).toBeInViewport();
});

for (const source of ["/en", "/en/projects/bondeth-ai"]) {
  test(
    "Byte transfers an editable brief from " + source + " without sending it",
    async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      let requests = 0;
      await page.route(/\/api\/(contact|chat)/, (route) => {
        requests++;
        return route.abort();
      });
      await page.goto(source);
      if (source === "/en")
        await page.locator("#message").fill("Existing notes");
      await page.getByRole("button", { name: /Chat with Bondeth/ }).click();
      const panel = page.locator("#pixel-chat-panel");
      await panel.getByText("Plan a project").click();
      await panel.getByRole("button", { name: "AI", exact: true }).click();
      await expect(
        panel.getByRole("link", { name: "Apsara Assistant" }),
      ).toHaveAttribute("href", "/en/projects/apsara-assistant");
      await panel
        .locator("textarea")
        .fill("Help visitors compare two products");
      await panel.getByText("Create brief").click();
      await expect(panel.locator("textarea")).toHaveValue(/Help visitors/);
      await panel.locator("textarea").fill("Edited draft for my shop");
      await panel.getByText("Review in contact form").click();
      await expect(page.locator("#message")).toHaveValue(
        source === "/en"
          ? "Existing notes\n\nEdited draft for my shop"
          : "Edited draft for my shop",
      );
      await expect(
        page.locator("#contact input[name=projectType]"),
      ).toHaveValue("AI solution or integration");
      await expect(page.locator("#contact")).toBeInViewport();
      expect(page.url()).not.toContain("Edited");
      expect(requests).toBe(0);
    },
  );
}

test("asking for a reference opens an editable, unsent request", async ({
  page,
}) => {
  await page.goto("/en#recommendations");
  await page.getByRole("link", { name: "Request a reference" }).click();
  await expect(page.locator("#message")).toHaveValue(/professional reference/);
  await expect(page.locator("#contact")).toBeInViewport();
});
