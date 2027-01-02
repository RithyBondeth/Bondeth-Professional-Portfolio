import { test, expect } from "@playwright/test";

for (const lang of ["en", "km"]) {
  test(`BondethOS links and feed preserve ${lang}`, async ({
    page,
    request,
  }) => {
    await page.goto(`/${lang}`, { waitUntil: "domcontentloaded" });
    const entry = page.locator("nav").getByRole("link", { name: "BondethOS" });
    await expect(entry).toHaveAttribute("target", "_blank");
    await expect(entry).toHaveAttribute("rel", "noopener");
    const destination = new URL((await entry.getAttribute("href"))!);
    expect(destination.pathname).toBe("/" + lang);
    expect(destination.origin).not.toBe(new URL(page.url()).origin);
    const res = await request.get(`/api/desktop/${lang}`);
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(data.profile.resume).toBe("/files/bondeth-resume.pdf");
    for (const key of ["projects", "labs", "notes"]) {
      const items = data.collections[key];
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(Object.keys(item).sort()).toEqual([
          "description",
          "href",
          "title",
        ]);
        expect(item.href.startsWith("/" + lang + "/")).toBeTruthy();
      }
    }
  });
}
