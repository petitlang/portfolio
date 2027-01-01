import { expect, type Page } from "@playwright/test";
import { Then, When } from "../fixtures";

Then(
  "the {string} section comes right before {string}",
  async ({ project }, title: string, next: string) => {
    await expect(project.section(title)).toBeVisible();
    const titles = await project.sectionTitles.allTextContents();
    expect(titles[titles.indexOf(title) + 1]).toBe(next);
  },
);

Then(
  "the {string} section shows {int} screenshots",
  async ({ project }, title: string, count: number) => {
    await expect(project.screenshots(project.section(title))).toHaveCount(
      count,
    );
  },
);

Then(
  "the {string} section shows, in order:",
  async ({ project }, title: string, table) => {
    const rows = table.hashes() as { screen: string; image: string }[];
    const images = project.screenshots(project.section(title));
    await expect(images).toHaveCount(rows.length);
    for (const [i, { screen, image }] of rows.entries()) {
      await expect(images.nth(i)).toHaveAttribute("alt", screen);
      await expect(images.nth(i)).toHaveAttribute("src", image);
    }
  },
);

/** The tab a click opened, kept for the next step of the same scenario. */
const opened = new WeakMap<Page, Page>();

When(
  "I click the screenshot {string}",
  async ({ page, project }, description: string) => {
    const tab = page.waitForEvent("popup");
    await project.screenshot(description).click();
    opened.set(page, await tab);
  },
);

Then(
  "{string} opens on its own, {int} pixels wide",
  async ({ page }, path: string, width: number) => {
    const tab = opened.get(page);
    if (!tab) throw new Error("No screenshot was clicked yet");
    await expect(tab).toHaveURL((url) => url.pathname === path);
    await expect
      .poll(() =>
        tab
          .locator("img")
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBe(width);
  },
);

Then(
  "every screenshot loads late and has its place kept at {int} by {int}",
  async ({ project }, width: number, height: number) => {
    const images = project.screenshots();
    await expect(images).not.toHaveCount(0);
    for (const image of await images.all()) {
      await expect(image).toHaveAttribute("loading", "lazy");
      await expect(image).toHaveAttribute("width", String(width));
      await expect(image).toHaveAttribute("height", String(height));
      // The size kept is the image's own, so nothing is stretched either.
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          image.evaluate((img: HTMLImageElement) => [
            img.naturalWidth,
            img.naturalHeight,
          ]),
        )
        .toEqual([width, height]);
    }
  },
);

Then(
  "the {int} screenshots sit in one row, inside the screen",
  async ({ page, project }, count: number) => {
    const images = project.screenshots();
    await expect(images).toHaveCount(count);
    const boxes = await images.evaluateAll((all) =>
      all.map((img) => {
        const { top, left, right } = img.getBoundingClientRect();
        return { top, left, right };
      }),
    );
    expect(new Set(boxes.map((b) => Math.round(b.top))).size).toBe(1);
    expect(boxes[0].left).toBeGreaterThanOrEqual(0);
    expect(boxes[count - 1].right).toBeLessThanOrEqual(
      page.viewportSize()?.width ?? 0,
    );
  },
);

When(
  "I scroll to the screenshot {string}",
  async ({ project }, description: string) => {
    await project.screenshot(description).scrollIntoViewIfNeeded();
    await expect(project.screenshot(description)).toBeInViewport();
  },
);

Then("the page has no {string} section", async ({ project }, title: string) => {
  await expect(project.sectionTitles).not.toHaveCount(0);
  await expect(project.sectionTitles.filter({ hasText: title })).toHaveCount(0);
  await expect(project.screenshots()).toHaveCount(0);
});
