import { expect } from "@playwright/test";
import { Given, Then, When } from "../fixtures";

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
  "without scrolling I can read these language tags in the introduction:",
  async ({ home, page }, table) => {
    const rows = table.hashes() as { tag: string }[];
    await expect(home.languageTags).toHaveCount(rows.length);
    for (const { tag } of rows) {
      await expect(home.languageTag(tag)).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  },
);

Then("the languages spoken are written only once", async ({ page }) => {
  await expect(
    page
      .getByRole("main")
      .getByText("DELF B2", { exact: true })
      .filter({ visible: true }),
  ).toHaveCount(1);
});

When("I point at the {string} tag", async ({ home }, tag: string) => {
  await home.languageTag(tag).hover();
});

When("I click the {string} tag", async ({ home }, tag: string) => {
  await home.languageTag(tag).click();
});

When("I press Enter on the {string} tag", async ({ home }, tag: string) => {
  await home.languageTag(tag).press("Enter");
});

When("I point at the page's title", async ({ page }) => {
  await page.getByRole("heading", { level: 1 }).hover();
});

When("I click the page's title", async ({ page }) => {
  await page.getByRole("heading", { level: 1 }).click();
});

Then("I can read these language details:", async ({ home }, table) => {
  const rows = table.hashes() as { fact: string; value: string }[];
  await expect(home.languageDetails).toHaveCount(1);
  await expect(home.languageDetails).toBeInViewport({ ratio: 1 });
  await expect(home.languageDetails.getByRole("term")).toHaveText(
    rows.map((row) => row.fact),
  );
  await expect(home.languageDetails.getByRole("definition")).toHaveText(
    rows.map((row) => row.value),
  );
});

Then(
  "the details titled {string} fit on the screen",
  async ({ home }, title: string) => {
    await expect(home.languageDetails).toHaveCount(1);
    await expect(home.languageDetails.getByText(title).first()).toBeVisible();
    await expect(home.languageDetails).toBeInViewport({ ratio: 1 });
  },
);

Then("no language details are shown", async ({ home }) => {
  await expect(home.languageTags).toHaveCount(3);
  await expect(home.languageDetails).toHaveCount(0);
});

Then(
  "without scrolling I can read {string} and {string} in the introduction",
  async ({ home, page }, email: string, phone: string) => {
    await expect(home.contactDetails.getByRole("definition")).toHaveText([
      email,
      phone,
    ]);
    for (const text of [email, phone]) {
      await expect(
        home.contactDetails.getByText(text, { exact: true }),
      ).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  },
);

Given("the site may use the clipboard", async ({ context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
});

Given("the browser refuses the clipboard", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () =>
      Promise.reject(new DOMException("refused", "NotAllowedError"));
  });
});

When("I press the {string} copy button", async ({ page }, name: string) => {
  await page.getByRole("button", { name, exact: true }).click();
});

When("I click the text {string}", async ({ home }, text: string) => {
  await home.contactDetails.getByText(text, { exact: true }).click();
});

Then("the clipboard holds {string}", async ({ page }, text: string) => {
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(text);
});

Then("the introduction says {string}", async ({ home }, text: string) => {
  await expect(
    home.contactDetails.getByText(text, { exact: true }),
  ).toBeInViewport({ ratio: 1 });
});

Then("the selected text is {string}", async ({ page }, text: string) => {
  await expect
    .poll(() => page.evaluate(() => String(window.getSelection()).trim()))
    .toBe(text);
});
