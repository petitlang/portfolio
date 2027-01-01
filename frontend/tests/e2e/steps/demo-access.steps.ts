import { expect, type Locator } from "@playwright/test";
import { Then, When } from "../fixtures";
import type { DemoLinksPage } from "../pages/DemoLinksPage";

async function expectNoLock(demoLinks: DemoLinksPage, link: Locator) {
  await expect(link).toBeVisible();
  await expect(demoLinks.lock(link)).toHaveCount(0);
  await expect(link).not.toHaveAttribute("title");
}

Then(
  "the demo {string} opens {string} with no lock",
  async ({ demoLinks }, demo: string, href: string) => {
    demoLinks.around = demoLinks.demoCard(demo);
    await expectNoLock(demoLinks, demoLinks.linkTo(demoLinks.around, href));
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

Then("nothing under it asks to email for access", async ({ demoLinks }) => {
  if (!demoLinks.around) throw new Error("No demo link was checked yet");
  await expect(demoLinks.emailLinks(demoLinks.around)).toHaveCount(0);
});

Then(
  "the {string} link in the details panel has no lock",
  async ({ ops, demoLinks }, name: string) => {
    await expectNoLock(
      demoLinks,
      ops.details.getByRole("link", { name, exact: true }),
    );
  },
);

/** Demos are other websites: the scenario answers for them. */
async function clickDemo(link: Locator) {
  await link
    .page()
    .context()
    .route(/^https:/, (route) =>
      route.fulfill({ contentType: "text/html", body: "<h1>Demo</h1>" }),
    );
  await link.click();
}

When("I click the {string} button", async ({ demoLinks }, name: string) => {
  await clickDemo(
    demoLinks.projectHeader.getByRole("link", { name, exact: true }),
  );
});

When(
  "I open the demo {string} from its card",
  async ({ demoLinks }, demo: string) => {
    await clickDemo(demoLinks.openLink(demo));
  },
);

Then("{string} opens in a new tab", async ({ page, context }, url: string) => {
  await expect.poll(() => context.pages().length).toBe(2);
  const tab = context.pages().find((opened) => opened !== page);
  await expect(tab ?? page).toHaveURL(url);
});

Then("the page is still {string}", async ({ page }, path: string) => {
  await expect(page).toHaveURL(path);
});

Then(
  "the {string} section says {string}",
  async ({ project }, title: string, text: string) => {
    await expect(project.story(title)).toContainText(text);
  },
);
