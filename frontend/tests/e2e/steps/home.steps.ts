import { expect } from "@playwright/test";
import { Then } from "../fixtures";

const BOARD = "Running right now";

Then("the headline reads {string}", async ({ home }, headline: string) => {
  await expect(home.headline).toHaveText(headline);
});

Then(
  "the internship wanted mentions {string}",
  async ({ home }, field: string) => {
    await expect(home.openTo).toContainText(field);
  },
);

Then(
  "the {string} link points to {string}",
  async ({ home }, name: string, href: string) => {
    await expect(home.link(name)).toHaveAttribute("href", href);
  },
);

Then(
  "the {string} board shows {int} demos",
  async ({ home }, title: string, count: number) => {
    await expect(home.demoCards(title)).toHaveCount(count);
  },
);

Then("these demos show:", async ({ home }, table) => {
  const rows = table.hashes() as {
    demo: string;
    status: string;
    "open link": string;
  }[];
  for (const row of rows) {
    const card = home.demoCard(BOARD, row.demo);
    await expect(card.getByText(row.status, { exact: true })).toBeVisible();
    const open = card.getByRole("link", { name: `Open ${row.demo}` });
    if (row["open link"] === "none") {
      await expect(open).toHaveCount(0);
    } else {
      await expect(open).toHaveAttribute("href", row["open link"]);
    }
  }
});

const list = (text: string) => text.split(",").map((item) => item.trim());

Then("the live demos carry these categories:", async ({ home }, table) => {
  for (const row of table.hashes() as { demo: string; categories: string }[]) {
    const card = home.demoCard(BOARD, row.demo);
    await expect(home.categories(card)).toHaveText(list(row.categories));
  }
});

Then(
  "every email link on the page writes to {string}",
  async ({ page }, address: string) => {
    const links = page.locator('a[href^="mailto:"]');
    await expect(links.first()).toBeAttached();
    const targets = await links.evaluateAll((all) =>
      all.map((link) => link.getAttribute("href")),
    );
    expect([...new Set(targets)]).toEqual([`mailto:${address}`]);
  },
);
