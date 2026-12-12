import { expect } from "@playwright/test";
import { Then, When } from "../fixtures";

When(
  "I filter the projects by {string}",
  async ({ projects }, technology: string) => {
    await projects.filterBy(technology);
  },
);

Then("I see {int} projects", async ({ projects }, count: number) => {
  await expect(projects.cards).toHaveCount(count);
});

Then("I see only these projects:", async ({ projects }, table) => {
  const titles = (table.hashes() as { project: string }[]).map(
    (row) => row.project,
  );
  await expect(projects.cardTitles).toHaveText(titles);
});

Then("the page has these sections:", async ({ page }, table) => {
  for (const { section } of table.hashes() as { section: string }[]) {
    await expect(
      page.getByRole("main").getByRole("heading", { level: 2, name: section }),
    ).toBeVisible();
  }
});

Then(
  "the main content has no link to {string}",
  async ({ page }, host: string) => {
    await expect(
      page.getByRole("main").locator(`a[href*="${host}"]`),
    ).toHaveCount(0);
  },
);

Then("the page says {string}", async ({ page }, text: string) => {
  await expect(
    page.getByRole("main").getByText(text, { exact: true }),
  ).toBeVisible();
});

Then("the server answers {int}", async ({ site }, status: number) => {
  expect(site.lastDownload?.status ?? site.lastResponse?.status()).toBe(status);
});

Then("the only GitHub links on the page are:", async ({ page }, table) => {
  const expected = (table.hashes() as { link: string }[])
    .map((row) => row.link)
    .sort();
  const hrefs = await page
    .locator('a[href*="github.com"]')
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute("href") ?? ""),
    );
  expect([...new Set(hrefs)].sort()).toEqual(expected);
});

Then("the site navigation offers {string}", async ({ page }, name: string) => {
  await expect(
    page
      .getByRole("banner")
      .getByRole("navigation")
      .getByRole("link", { name, exact: true }),
  ).toBeVisible();
});

Then("these projects carry these categories:", async ({ projects }, table) => {
  for (const row of table.hashes() as {
    project: string;
    categories: string;
  }[]) {
    const expected = row.categories.split(",").map((item) => item.trim());
    await expect(projects.categories(row.project)).toHaveText(expected);
  }
});
