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

  get filter(): Locator {
    return this.page.getByRole("combobox");
  }

  async filterBy(technology: string) {
    await this.filter.selectOption({ label: technology });
    return this;
  }
}
