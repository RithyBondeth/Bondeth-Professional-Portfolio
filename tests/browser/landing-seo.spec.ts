import { expect, test } from "@playwright/test";

for (const lang of ["en", "km"]) {
  test(`${lang} landing metadata is available without JavaScript`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto("/" + lang, { waitUntil: "domcontentloaded" });
    await expect(page).toHaveTitle(/^Rithy Bondeth — /);
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href");
    const url = new URL(canonical!);
    expect(url.pathname).toBe("/" + lang);
    for (const locale of ["en", "km", "x-default"]) {
      await expect(page.locator(`link[hreflang="${locale}"]`)).toHaveAttribute(
        "href",
        url.origin + (locale === "km" ? "/km" : "/en"),
      );
    }
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      url.href,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /^https?:\/\//,
    );
    const data = await page
      .locator('main > script[type="application/ld+json"]')
      .textContent();
    const graph = JSON.parse(data!)["@graph"];
    const person = graph.find(
      (node: Record<string, unknown>) => node["@type"] === "Person",
    );
    expect(person.name).toBe("Rithy Bondeth");
    expect(graph).toContainEqual(
      expect.objectContaining({
        "@type": "ProfilePage",
        url: url.href,
        inLanguage: lang,
        mainEntity: { "@id": person["@id"] },
      }),
    );
    await page.close();
  });
}
