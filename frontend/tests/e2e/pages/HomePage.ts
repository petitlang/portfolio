import type { Locator, Page } from "@playwright/test";

/** The profile page: identity rail and the live demos board. */
export class HomePage {
  constructor(readonly page: Page) {}

  link(name: string): Locator {
    return this.page.getByRole("main").getByRole("link", { name, exact: true });
  }

  board(title: string): Locator {
    return this.page.getByRole("region", { name: title });
  }

  demoCards(boardTitle: string): Locator {
    return this.board(boardTitle).getByTestId("demo-card");
  }

  /** The category chips of a card, in order. */
  categories(card: Locator): Locator {
    return card.getByTestId("categories").getByRole("listitem");
  }

  demoCard(boardTitle: string, demoTitle: string): Locator {
    return this.demoCards(boardTitle).filter({
      has: this.page.getByRole("heading", {
        level: 3,
        name: demoTitle,
        exact: true,
      }),
    });
  }
}
