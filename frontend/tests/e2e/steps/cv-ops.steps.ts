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
