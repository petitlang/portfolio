import { expect } from "@playwright/test";
import { Given, Then, When } from "../fixtures";

Given("I open {string}", async ({ site }, path: string) => {
  await site.open(path);
});

When(
  "I switch the language to {string}",
  async ({ site }, languageName: string) => {
    await site.switchLanguage(languageName);
  },
);

Given(
  "my screen is {int} by {int} pixels",
  async ({ page }, width: number, height: number) => {
    await page.setViewportSize({ width, height });
  },
);

Then("the page language is {string}", async ({ site }, lang: string) => {
  await expect(site.html).toHaveAttribute("lang", lang);
});

Then("the main heading is {string}", async ({ site }, text: string) => {
  await expect(site.mainHeading).toHaveText(text);
});

Then("I end up on {string}", async ({ page }, path: string) => {
  await expect(page).toHaveURL((url) => url.pathname === path);
});

Then("the page declares these language versions:", async ({ site }, table) => {
  const expected = (table.hashes() as { hreflang: string; href: string }[]).map(
    (row) => [row.hreflang, row.href],
  );
  await expect(site.alternateLinks).toHaveCount(expected.length);
  for (const [hreflang, href] of expected) {
    await expect(
      site.page.locator(`head link[rel="alternate"][hreflang="${hreflang}"]`),
    ).toHaveAttribute("href", href);
  }
});

Then("the page does not scroll sideways", async ({ site }) => {
  await expect.poll(() => site.horizontalOverflow()).toBeLessThanOrEqual(0);
});
