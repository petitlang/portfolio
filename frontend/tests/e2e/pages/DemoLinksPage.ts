import type { Locator, Page } from "@playwright/test";

/**
 * Links that open a demo (home cards, project pages, the ops details) and
 * what they say about access: a lock with its tooltip, and a note to email.
 */
export class DemoLinksPage {
  /** Where the demo link checked last sits: its card or its project header. */
  around: Locator | null = null;

  constructor(readonly page: Page) {}

  /** A card of the live demos board, found by its title. */
  demoCard(title: string): Locator {
    return this.page.getByTestId("demo-card").filter({
      has: this.page.getByRole("heading", {
        level: 3,
        name: title,
        exact: true,
      }),
    });
  }

  /** The link of a card that opens the demo itself, not its project page. */
  openLink(title: string): Locator {
    return this.demoCard(title).getByRole("link", { name: title });
  }

  /** The header of a project page: title, demo and source links. */
  get projectHeader(): Locator {
    return this.page.getByRole("main").locator("article > header");
  }

  /** The demo's link inside a card or header, by where it leads. */
  linkTo(container: Locator, href: string): Locator {
    return container.locator(`a[href="${href}"]`);
  }

  /** The lock drawn on a link to a demo that needs a sign-in. */
  lock(link: Locator): Locator {
    return link.getByTestId("access-lock");
  }

  emailLinks(container: Locator): Locator {
    return container.locator('a[href^="mailto:"]');
  }
}
