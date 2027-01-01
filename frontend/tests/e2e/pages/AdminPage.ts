import type { Locator, Page } from "@playwright/test";

/** The private admin page and what the mocked admin API received. */
export class AdminPage {
  /** The last profile PUT, as the admin API received it. */
  savedProfile: { headers: Record<string, string>; body: unknown } | null =
    null;
  /** The last project PUT, as the admin API received it. */
  savedProject: unknown = null;
  /** The last journal entry sent, and the address it was sent to. */
  savedJournalEntry: { path: string; body: unknown } | null = null;
  refusal: { field: string; message: string } | null = null;
  /** Slugs of the projects whose demo the admin API says is on request. */
  readonly onRequest: string[] = [];

  constructor(readonly page: Page) {}

  field(label: string): Locator {
    return this.page.getByLabel(label, { exact: true });
  }

  /** The block around a field: its input and the message shown for it. */
  fieldBlock(label: string): Locator {
    return this.page.locator("[data-field]").filter({ has: this.field(label) });
  }

  /** Opens the editor of one project: its tab, then its entry in the list. */
  async editProject(title: string) {
    await this.page
      .getByRole("navigation", { name: "Content" })
      .getByRole("button", { name: "Projects", exact: true })
      .click();
    await this.page
      .getByRole("navigation", { name: "Projects list" })
      .getByRole("button", { name: title, exact: true })
      .click();
  }

  /** Opens the journal of one project: its tab, then the project. */
  private async openJournal(project: string): Promise<Locator> {
    await this.page
      .getByRole("navigation", { name: "Content" })
      .getByRole("button", { name: "Build journal", exact: true })
      .click();
    await this.page
      .getByRole("combobox", { name: "Project" })
      .selectOption(project);
    return this.page.getByRole("navigation", { name: "Build journal list" });
  }

  async editJournalEntry(title: string, project: string) {
    const list = await this.openJournal(project);
    await list.getByRole("button", { name: title, exact: true }).click();
  }

  async newJournalEntry(project: string) {
    const list = await this.openJournal(project);
    await list.getByRole("button", { name: "+ New" }).click();
  }

  get saveButton(): Locator {
    return this.page.getByRole("button", { name: "Save", exact: true });
  }
}
