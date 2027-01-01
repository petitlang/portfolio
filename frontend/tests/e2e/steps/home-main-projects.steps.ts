import { expect } from "@playwright/test";
import { Then } from "../fixtures";

Then(
  "without scrolling I can read the name, the logo and the summary of these projects:",
  async ({ home, page }, table) => {
    for (const { project } of table.hashes() as { project: string }[]) {
      const card = home.mainProject(project);
      for (const part of [
        card.getByRole("heading", { level: 3 }),
        card.getByTestId("project-logo"),
        card.getByTestId("summary"),
      ]) {
        await expect(part).toBeInViewport({ ratio: 1 });
      }
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  },
);

Then(
  "the main projects end within {int} screens",
  async ({ home, page }, screens: number) => {
    await expect(home.mainProjects).toHaveCount(3);
    const box = await home.mainProjects.last().boundingBox();
    const height = page.viewportSize()?.height ?? 0;
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeGreaterThan(0);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
      screens * height,
    );
  },
);

Then(
  "the home page's sections come in this order:",
  async ({ home }, table) => {
    await expect(home.sections).toHaveText(
      (table.hashes() as { section: string }[]).map((row) => row.section),
    );
  },
);

Then(
  "without scrolling I can read the headline, the internship wanted and the {string} and {string} links",
  async ({ home }, first: string, second: string) => {
    for (const part of [
      home.headline,
      home.openTo,
      home.link(first),
      home.link(second),
    ]) {
      await expect(part).toBeInViewport({ ratio: 1 });
    }
  },
);

Then(
  "the {string} section lists these languages:",
  async ({ home }, title: string, table) => {
    const rows = table.hashes() as { language: string; level: string }[];
    const section = home.board(title);
    await expect(section.getByRole("term")).toHaveText(
      rows.map((row) => row.language),
    );
    await expect(section.getByRole("definition")).toHaveText(
      rows.map((row) => row.level),
    );
  },
);
