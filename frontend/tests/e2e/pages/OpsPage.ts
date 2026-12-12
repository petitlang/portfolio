import type { Locator, Page } from "@playwright/test";

/** The ops panel: topology diagram and its legend. */
export class OpsPage {
  constructor(readonly page: Page) {}

  get serviceNodes(): Locator {
    return this.page.getByTestId("service-node");
  }

  serviceNames(): Locator {
    return this.serviceNodes.getByTestId("service-name");
  }

  serviceStatuses(): Locator {
    return this.serviceNodes.getByTestId("service-status");
  }

  get legendStatuses(): Locator {
    return this.page.getByTestId("legend-statuses").getByRole("listitem");
  }
}
