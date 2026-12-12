import type { Locator, Page } from "@playwright/test";

/** The ops panel: topology diagram, its legend and the details panel. */
export class OpsPage {
  /** Where each service was on screen before the scenario moved it. */
  readonly startedAt = new Map<string, { x: number; y: number }>();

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

  service(name: string): Locator {
    return this.serviceNodes.filter({
      has: this.page.getByTestId("service-name").getByText(name, {
        exact: true,
      }),
    });
  }

  /** Names of the services that are not dimmed, in diagram order. */
  highlightedNames(): Locator {
    return this.page
      .locator('[data-testid="service-node"][data-dimmed="false"]')
      .getByTestId("service-name");
  }

  get legendStatuses(): Locator {
    return this.page.getByTestId("legend-statuses").getByRole("listitem");
  }

  /** The type filter above the diagram. */
  get typeFilter(): Locator {
    return this.page.getByRole("group", { name: "Show only" });
  }

  get details(): Locator {
    return this.page.getByTestId("service-details");
  }

  detailsTitle(): Locator {
    return this.details.getByRole("heading", { level: 2 });
  }

  detailsKind(): Locator {
    return this.details.getByTestId("details-kind");
  }

  connections(): Locator {
    return this.details.getByTestId("connection");
  }

  get resetLayout(): Locator {
    return this.page.getByRole("button", { name: "Reset layout" });
  }
}
