import type { APIResponse, Locator, Page } from "@playwright/test";

/**
 * The icons a page declares in its <head>: for the browser tab and
 * bookmarks (rel="icon") and for a phone's home screen (apple-touch-icon).
 */
export class TabIconsPage {
  constructor(readonly page: Page) {}

  get svgTabIcon(): Locator {
    return this.page.locator('head link[rel="icon"][type="image/svg+xml"]');
  }

  get homeScreenIcon(): Locator {
    return this.page.locator('head link[rel="apple-touch-icon"]');
  }

  get allIcons(): Locator {
    return this.page.locator(
      'head link[rel="icon"], head link[rel="apple-touch-icon"]',
    );
  }

  /** A link's address, resolved against the page as the browser does. */
  address(link: Locator): Promise<string> {
    return link.evaluate((element) => (element as HTMLLinkElement).href);
  }

  download(address: string): Promise<APIResponse> {
    return this.page.request.get(address);
  }
}
