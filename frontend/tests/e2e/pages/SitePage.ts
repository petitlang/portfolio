import type { Locator, Page, Response } from "@playwright/test";

/** Parts every page shares: document language, header, hreflang links. */
export class SitePage {
  lastResponse: Response | null = null;
  lastDownload: { status: number; contentType: string; body: Buffer } | null =
    null;

  constructor(readonly page: Page) {}

  async open(path: string) {
    this.lastDownload = null;
    this.lastResponse = await this.page.goto(path);
    return this;
  }

  get html(): Locator {
    return this.page.locator("html");
  }

  get mainHeading(): Locator {
    return this.page.getByRole("heading", { level: 1 });
  }

  get alternateLinks(): Locator {
    return this.page.locator('head link[rel="alternate"][hreflang]');
  }

  languageLink(languageName: string): Locator {
    return this.page
      .getByRole("banner")
      .getByRole("link", { name: languageName, exact: true });
  }

  async switchLanguage(languageName: string) {
    await this.languageLink(languageName).click();
    return this;
  }

  /** How far the page can scroll sideways, in CSS pixels. */
  horizontalOverflow(): Promise<number> {
    return this.page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
  }
}
