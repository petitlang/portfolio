import { expect, type Locator } from "@playwright/test";
import { Then } from "../fixtures";

/** The image is the expected file, and the browser could draw it. */
async function expectLogo(logo: Locator, src: string) {
  await expect(logo).toHaveAttribute("src", src);
  await logo.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      logo.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth,
      ),
    )
    .toBeGreaterThan(0);
}

Then(
  "the card {string} shows the logo {string}",
  async ({ projects }, title: string, src: string) => {
    await expectLogo(projects.logo(title), src);
  },
);

Then("the card {string} shows no logo", async ({ projects }, title: string) => {
  await expect(projects.card(title)).toBeVisible();
  await expect(projects.logo(title)).toHaveCount(0);
});

Then(
  "the project page shows the logo {string}",
  async ({ project }, src: string) => {
    await expectLogo(project.logo, src);
  },
);

Then("the project page shows no logo", async ({ page, project }) => {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(project.logo).toHaveCount(0);
});

Then(
  "the featured projects show these logos, in order:",
  async ({ home }, table) => {
    const logos = (table.hashes() as { logo: string }[]).map((r) => r.logo);
    await expect(home.featuredLogos).toHaveCount(logos.length);
    for (const [i, src] of logos.entries()) {
      await expectLogo(home.featuredLogos.nth(i), src);
    }
  },
);
