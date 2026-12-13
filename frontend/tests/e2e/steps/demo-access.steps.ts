import { expect, type Locator } from "@playwright/test";
import { Then } from "../fixtures";
import type { DemoLinksPage } from "../pages/DemoLinksPage";

async function expectLock(
  demoLinks: DemoLinksPage,
  link: Locator,
  marker: string,
) {
  await expect(link).toBeVisible();
  await expect(demoLinks.lock(link)).toBeVisible();
  // The marker is the link's tooltip, which also describes it to screen readers.
  await expect(link).toHaveAttribute("title", marker);
  await expect(link).toHaveAccessibleDescription(marker);
}

async function expectNoLock(demoLinks: DemoLinksPage, link: Locator) {
  await expect(link).toBeVisible();
  await expect(demoLinks.lock(link)).toHaveCount(0);
  await expect(link).not.toHaveAttribute("title");
}

Then(
  "the demo {string} opens {string} with a lock marked {string}",
  async ({ demoLinks }, demo: string, href: string, marker: string) => {
    demoLinks.around = demoLinks.demoCard(demo);
    await expectLock(
      demoLinks,
      demoLinks.linkTo(demoLinks.around, href),
      marker,
    );
  },
);

Then(
  "the demo {string} opens {string} with no lock",
  async ({ demoLinks }, demo: string, href: string) => {
    demoLinks.around = demoLinks.demoCard(demo);
    await expectNoLock(demoLinks, demoLinks.linkTo(demoLinks.around, href));
  },
);

Then(
  "the {string} button opens {string} with a lock marked {string}",
  async ({ demoLinks }, name: string, href: string, marker: string) => {
    demoLinks.around = demoLinks.projectHeader;
    const link = demoLinks.around.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", href);
    await expectLock(demoLinks, link, marker);
  },
);

Then(
  "the {string} button opens {string} with no lock",
  async ({ demoLinks }, name: string, href: string) => {
    demoLinks.around = demoLinks.projectHeader;
    const link = demoLinks.around.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", href);
    await expectNoLock(demoLinks, link);
  },
);

Then(
  "under it, {string} links to {string}",
  async ({ demoLinks }, note: string, href: string) => {
    if (!demoLinks.around) throw new Error("No demo link was checked yet");
    await expect(
      demoLinks.around.getByRole("link", { name: note, exact: true }),
    ).toHaveAttribute("href", href);
  },
);

Then("nothing under it asks to email for access", async ({ demoLinks }) => {
  if (!demoLinks.around) throw new Error("No demo link was checked yet");
  await expect(demoLinks.emailLinks(demoLinks.around)).toHaveCount(0);
});

Then(
  "the {string} link in the details panel has a lock marked {string}",
  async ({ ops, demoLinks }, name: string, marker: string) => {
    await expectLock(
      demoLinks,
      ops.details.getByRole("link", { name, exact: true }),
      marker,
    );
  },
);

Then(
  "the {string} link in the details panel has no lock",
  async ({ ops, demoLinks }, name: string) => {
    await expectNoLock(
      demoLinks,
      ops.details.getByRole("link", { name, exact: true }),
    );
  },
);
