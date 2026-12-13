import { readFileSync } from "node:fs";
import { expect } from "@playwright/test";
import { Given, Then, When } from "../fixtures";

const CSRF = "csrf-test-token";
const profile = JSON.parse(readFileSync("content/profile.json", "utf8"));

Then("the page asks search engines not to index it", async ({ page }) => {
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});

Then("there is a {string} button", async ({ page }, name: string) => {
  await expect(page.getByRole("button", { name })).toBeVisible();
});

Then("the file says {string}", async ({ site }, text: string) => {
  expect(site.lastDownload?.body.toString("utf8")).toContain(text);
});

Given("the admin API answers as signed in", async ({ page, admin }) => {
  await page.route("**/api/v1/admin/me", (route) =>
    route.fulfill({ json: { username: "admin" } }),
  );
  await page.route("**/api/v1/admin/csrf", (route) =>
    route.fulfill({ json: { headerName: "X-CSRF-TOKEN", token: CSRF } }),
  );
  await page.route("**/api/v1/admin/profile", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      return route.fulfill({ json: profile });
    }
    admin.savedProfile = {
      headers: await request.allHeaders(),
      body: request.postDataJSON(),
    };
    if (admin.refusal) {
      return route.fulfill({
        status: 400,
        contentType: "application/problem+json",
        json: {
          status: 400,
          title: "Bad Request",
          errors: [admin.refusal],
        },
      });
    }
    return route.fulfill({ json: admin.savedProfile.body });
  });
});

Given(
  "the admin API refuses profile saves because {string} {string}",
  async ({ admin }, field: string, message: string) => {
    admin.refusal = { field, message };
  },
);

When(
  "I change the {string} field to {string}",
  async ({ admin }, label: string, value: string) => {
    await admin.field(label).fill(value);
  },
);

When("I save", async ({ admin }) => {
  await admin.saveButton.click();
});

Then(
  "the admin API received a profile whose {string} is {string}",
  async ({ admin }, path: string, value: string) => {
    await expect.poll(() => admin.savedProfile).not.toBeNull();
    const found = path
      .split(".")
      .reduce<unknown>(
        (o, key) => (o as Record<string, unknown>)?.[key],
        admin.savedProfile?.body,
      );
    expect(found).toBe(value);
  },
);

Then("that request carried the CSRF token", async ({ admin }) => {
  expect(admin.savedProfile?.headers["x-csrf-token"]).toBe(CSRF);
});

Then(
  "the {string} field shows {string}",
  async ({ admin }, label: string, message: string) => {
    await expect(admin.fieldBlock(label)).toContainText(message);
  },
);
