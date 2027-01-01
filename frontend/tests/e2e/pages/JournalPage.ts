import type { JSHandle, Locator, Page } from "@playwright/test";

/** A project's timeline: on its card, on its page and beside each entry. */
export class JournalPage {
  private watched: JSHandle<Node> | null = null;

  constructor(readonly page: Page) {}

  private get main(): Locator {
    return this.page.getByRole("main");
  }

  /** A project card, on the home page or in the project list. */
  card(title: string): Locator {
    return this.main.getByRole("article").filter({
      has: this.page.getByRole("heading", { name: title, exact: true }),
    });
  }

  strip(title: string): Locator {
    return this.card(title).getByTestId("journal-strip");
  }

  /** The timeline of a project page. */
  timeline(name?: string): Locator {
    return this.main.getByRole("region", {
      name: name ?? /^(Journal de bord|Build journal|开发日记)$/,
    });
  }

  get entries(): Locator {
    return this.timeline().getByTestId("journal-entry");
  }

  entry(title: string): Locator {
    return this.entries.filter({
      has: this.page.getByRole("heading", { name: title, exact: true }),
    });
  }

  entryLink(title: string): Locator {
    return this.entry(title).getByRole("link", { name: title, exact: true });
  }

  /** The entry's card: what steps back when a filter leaves it out. */
  face(entry: Locator): Locator {
    return entry.getByTestId("journal-card");
  }

  /** The entry's pad once the signal has lit it: invisible until then. */
  signal(title: string): Locator {
    return this.entry(title).getByTestId("journal-signal");
  }

  async openEntry(title: string) {
    await this.entryLink(title).click();
    return this;
  }

  async showOnly(kind: string) {
    await this.timeline()
      .getByRole("button", { name: kind, exact: true })
      .click();
    return this;
  }

  /** The timeline that stays beside an entry (a progress bar on a phone). */
  get rail(): Locator {
    return this.page.getByTestId("journal-rail");
  }

  get currentInRail(): Locator {
    return this.rail.locator('[aria-current="page"]');
  }

  async watchRail() {
    this.watched = await this.rail.elementHandle();
  }

  /** Whether the rail seen earlier is still the one on the page. */
  async sameRail(): Promise<boolean> {
    return (await this.watched?.evaluate((node) => node.isConnected)) ?? false;
  }

  get sections(): Locator {
    return this.main
      .getByTestId("journal-story")
      .getByRole("heading", { level: 2 });
  }

  get previous(): Locator {
    return this.main.locator('a[rel="prev"]');
  }

  get next(): Locator {
    return this.main.locator('a[rel="next"]');
  }

  get backToProject(): Locator {
    return this.page.getByTestId("journal-back");
  }

  figure(label: string): Locator {
    return this.main.getByRole("figure", { name: label });
  }

  picture(caption: string): Locator {
    return this.main.getByRole("figure", { name: caption }).getByRole("img");
  }

  /** Animations still running, by name: loops and transitions alike. */
  runningAnimations(): Promise<string[]> {
    return this.page.evaluate(() =>
      document
        .getAnimations()
        .filter((animation) => animation.playState === "running")
        .map((animation) =>
          animation instanceof CSSAnimation
            ? animation.animationName
            : animation.constructor.name,
        ),
    );
  }
}
