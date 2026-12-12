import { expect, type Locator, type Page } from "@playwright/test";

/** The ops panel: topology diagram, its legend and the details panel. */
export class OpsPage {
  /** Where each service was in the diagram before the scenario moved it. */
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

  get diagram(): Locator {
    return this.page.getByTestId("ops-diagram");
  }

  /**
   * Clicks only work once the page's scripts run, and the diagram is then
   * redrawn to fit its canvas: wait for the zoom buttons (drawn by script),
   * then for the drawing to stop moving.
   */
  async waitUntilInteractive(): Promise<void> {
    await expect(this.diagram.locator(".react-flow__controls")).toBeVisible();
    const drawing = this.diagram.locator(".react-flow__viewport");
    let previous: string | null = null;
    await expect
      .poll(
        async () => {
          const now = await drawing.getAttribute("style");
          const settled = now === previous;
          previous = now;
          return settled;
        },
        { intervals: [100] },
      )
      .toBe(true);
  }

  /**
   * Where a service sits inside the diagram, in screen pixels. Measured
   * against the diagram, not the page, so page scrolling does not count.
   */
  async positionInDiagram(name: string): Promise<{ x: number; y: number }> {
    const [node, diagram] = await Promise.all([
      this.service(name).boundingBox(),
      this.diagram.boundingBox(),
    ]);
    if (!node || !diagram) throw new Error(`${name} is not on screen`);
    return {
      x: Math.round(node.x - diagram.x),
      y: Math.round(node.y - diagram.y),
    };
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
