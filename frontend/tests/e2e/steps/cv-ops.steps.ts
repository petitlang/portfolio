import { expect } from "@playwright/test";
import { Then, When } from "../fixtures";

When("I download {string}", async ({ site, request }, path: string) => {
  site.lastResponse = null;
  const response = await request.get(path);
  site.lastDownload = {
    status: response.status(),
    contentType: response.headers()["content-type"] ?? "",
    body: await response.body(),
  };
});

Then("the file is a PDF", async ({ site }) => {
  expect(site.lastDownload?.contentType).toContain("application/pdf");
  expect(site.lastDownload?.body.subarray(0, 5).toString("latin1")).toBe(
    "%PDF-",
  );
});

Then("the diagram shows these services:", async ({ ops }, table) => {
  const names = (table.hashes() as { service: string }[]).map(
    (row) => row.service,
  );
  await expect(ops.serviceNames()).toHaveText(names, { useInnerText: true });
});

Then(
  "every service shows the status {string}",
  async ({ ops }, status: string) => {
    const count = await ops.serviceNodes.count();
    expect(count).toBeGreaterThan(0);
    await expect(ops.serviceStatuses()).toHaveText(Array(count).fill(status));
  },
);

Then("the legend lists these statuses:", async ({ ops }, table) => {
  const statuses = (table.hashes() as { status: string }[]).map(
    (row) => row.status,
  );
  await expect(ops.legendStatuses).toHaveText(statuses);
});

Then("no service description is cut off", async ({ ops }) => {
  const clipped = await ops.serviceNodes
    .getByTestId("service-sublabel")
    .evaluateAll((els) =>
      els
        .filter((el) => el.scrollHeight > el.clientHeight + 1)
        .map((el) => el.textContent),
    );
  expect(clipped).toEqual([]);
});

When("I click the service {string}", async ({ ops }, name: string) => {
  await ops.service(name).click();
});

Then(
  "the details panel shows {string}, a {string} service",
  async ({ ops }, name: string, kind: string) => {
    await expect(ops.detailsTitle()).toHaveText(name);
    await expect(ops.detailsKind()).toHaveText(kind);
  },
);

Then("the details panel lists these connections:", async ({ ops }, table) => {
  const rows = table.hashes() as {
    direction: string;
    service: string;
    over: string;
  }[];
  await expect(ops.connections()).toHaveCount(rows.length);
  for (const [i, row] of rows.entries()) {
    const connection = ops.connections().nth(i);
    await expect(connection.getByTestId("direction")).toHaveText(row.direction);
    await expect(connection.getByRole("button")).toHaveText(row.service);
    await expect(connection.getByTestId("protocol")).toHaveText(row.over);
  }
});

When("I follow the connection to {string}", async ({ ops }, name: string) => {
  await ops.details.getByRole("button", { name, exact: true }).click();
});

Then(
  "the {string} link in the details panel points to {string}",
  async ({ ops }, name: string, href: string) => {
    await expect(
      ops.details.getByRole("link", { name, exact: true }),
    ).toHaveAttribute("href", href);
  },
);

Then("only these services stay highlighted:", async ({ ops }, table) => {
  const names = (table.hashes() as { service: string }[]).map(
    (row) => row.service,
  );
  await expect(ops.highlightedNames()).toHaveText(names, {
    useInnerText: true,
  });
});

Then("every service is highlighted", async ({ ops }) => {
  const count = await ops.serviceNodes.count();
  expect(count).toBeGreaterThan(0);
  await expect(ops.highlightedNames()).toHaveCount(count);
});

When("I show only the {string} services", async ({ ops }, kind: string) => {
  await ops.typeFilter.getByRole("button", { name: kind }).click();
});

When("I show all the services again", async ({ ops }) => {
  await ops.typeFilter.getByRole("button", { name: "All" }).click();
});

When("I close the details panel", async ({ page }) => {
  await page.keyboard.press("Escape");
});

Then("the details panel says {string}", async ({ ops }, text: string) => {
  await expect(ops.details).toContainText(text);
});

When(
  "I drag the service {string} {int} pixels down",
  async ({ ops, page }, name: string, pixels: number) => {
    const node = ops.service(name);
    const box = await node.boundingBox();
    if (!box) throw new Error(`${name} is not on screen`);
    ops.startedAt.set(name, { x: box.x, y: box.y });
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + pixels, { steps: 12 });
    await page.mouse.up();
  },
);

Then(
  "the service {string} is {int} pixels lower than it started",
  async ({ ops }, name: string, pixels: number) => {
    const start = ops.startedAt.get(name);
    await expect
      .poll(async () => {
        const box = await ops.service(name).boundingBox();
        return Math.round((box?.y ?? 0) - (start?.y ?? 0));
      })
      .toBe(pixels);
  },
);

When("I reset the layout", async ({ ops }) => {
  await ops.resetLayout.click();
});

Then(
  "the service {string} is back where it started",
  async ({ ops }, name: string) => {
    const start = ops.startedAt.get(name);
    await expect
      .poll(async () => {
        const box = await ops.service(name).boundingBox();
        return [Math.round(box?.x ?? -1), Math.round(box?.y ?? -1)];
      })
      .toEqual([Math.round(start?.x ?? 0), Math.round(start?.y ?? 0)]);
  },
);

const occurrences = (text: string, needle: string) =>
  text.split(needle).length - 1;

Then(
  "the page draws {int} services and {int} connections",
  async ({ site }, services: number, connections: number) => {
    const html = site.lastDownload?.body.toString("utf8") ?? "";
    expect(occurrences(html, 'data-testid="service-node"')).toBe(services);
    expect(occurrences(html, 'class="react-flow__edge-path"')).toBe(
      connections,
    );
  },
);
