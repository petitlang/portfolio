import type { Locator, Page } from "@playwright/test";

/** The profile page: identity rail and the live demos board. */
export class HomePage {
  constructor(readonly page: Page) {}

  link(name: string): Locator {
    return this.page.getByRole("main").getByRole("link", { name, exact: true });
  }

  get headline(): Locator {
    return this.page.getByTestId("headline");
  }

  /** The "open to" card: the internship Mouzheng is looking for. */
  get openTo(): Locator {
    return this.page.getByTestId("open-to");
  }

  /** The email and the phone number in the introduction, as plain text. */
  get contactDetails(): Locator {
    return this.page.getByTestId("contact-details");
  }

  /** The tags in the introduction: each language spoken, with its level. */
  get languageTags(): Locator {
    return this.page.getByTestId("spoken-languages").getByRole("button");
  }

  languageTag(name: string): Locator {
    return this.page
      .getByTestId("spoken-languages")
      .getByRole("button", { name, exact: true });
  }

  /** The details of a language that are open right now. */
  get languageDetails(): Locator {
    return this.page.getByTestId("language-details").filter({ visible: true });
  }

  board(title: string): Locator {
    return this.page.getByRole("region", { name: title });
  }

  demoCards(boardTitle: string): Locator {
    return this.board(boardTitle).getByTestId("demo-card");
  }

  /** A main project's card: its name, logo and summary. */
  mainProject(title: string): Locator {
    return this.page
      .getByRole("main")
      .getByRole("article")
      .filter({
        has: this.page.getByRole("heading", {
          level: 3,
          name: title,
          exact: true,
        }),
      });
  }

  get mainProjects(): Locator {
    return this.page.getByRole("main").getByRole("article");
  }

  /** The titles of the page's sections, in reading order. */
  get sections(): Locator {
    return this.page
      .getByRole("main")
      .locator("section[aria-labelledby]")
      .getByRole("heading", { level: 2 });
  }

  get featuredLogos(): Locator {
    return this.page.getByRole("main").getByTestId("project-logo");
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
