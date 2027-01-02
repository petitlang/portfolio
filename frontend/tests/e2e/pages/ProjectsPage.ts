import type { Locator, Page } from "@playwright/test";

/** The project list with its technology filter. */
export class ProjectsPage {
  constructor(readonly page: Page) {}

  get cards(): Locator {
    return this.page.getByRole("main").getByRole("article");
  }

  get cardTitles(): Locator {
    return this.cards.getByRole("heading", { level: 2 });
  }

  card(title: string): Locator {
    return this.cards.filter({
      has: this.page.getByRole("heading", {
        level: 2,
        name: title,
        exact: true,
      }),
    });
  }

  /** The category chips of a project card, in order. */
  categories(title: string): Locator {
    return this.card(title).getByTestId("categories").getByRole("listitem");
  }

  logo(title: string): Locator {
    return this.card(title).getByTestId("project-logo");
  }

  get filter(): Locator {
    return this.page.getByRole("combobox");
  }

  async filterBy(technology: string) {
    await this.filter.selectOption(technology);
    return this;
  }
}
