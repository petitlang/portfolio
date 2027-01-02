import type { Locator, Page } from "@playwright/test";

/** The page of one project: its logo, its sections and its screenshots. */
export class ProjectPage {
  constructor(readonly page: Page) {}

  get logo(): Locator {
    return this.page.getByRole("main").getByTestId("project-logo");
  }

  /** The section titles, in reading order. */
  get sectionTitles(): Locator {
    return this.page.getByRole("main").getByRole("heading", { level: 2 });
  }

  section(title: string): Locator {
    return this.page.getByRole("region", { name: title, exact: true });
  }

  /** A part of the story (My role, Context...), found by its title. */
  story(title: string): Locator {
    return this.page
      .getByRole("main")
      .locator("section")
      .filter({
        has: this.page.getByRole("heading", {
          level: 2,
          name: title,
          exact: true,
        }),
      });
  }

  /** The screenshots inside a section, or anywhere on the page. */
  screenshots(within: Locator = this.page.getByRole("main")): Locator {
    return within.getByTestId("screenshot");
  }

  /** The link around a screenshot; its name is the screenshot's description. */
  screenshot(description: string): Locator {
    return this.page.getByRole("link", { name: description, exact: true });
  }
}
