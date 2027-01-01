import { readFileSync } from "node:fs";
import { expect } from "@playwright/test";
import { Given, Then, When } from "../fixtures";

const CSRF = "csrf-test-token";
const profile = JSON.parse(readFileSync("content/profile.json", "utf8"));
/** Projects as the admin API lists them: the content file without metrics, all published. */
const adminProjects = (
  JSON.parse(readFileSync("content/projects.json", "utf8")) as {
    slug: string;
    metrics: unknown;
  }[]
).map(({ metrics: _metrics, ...project }) => ({ ...project, published: true }));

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
  await page.route("**/api/v1/admin/projects", (route) =>
    route.fulfill({
      json: adminProjects.map((project) =>
        admin.onRequest.includes(project.slug)
          ? { ...project, demoAccess: "on-request" }
          : project,
      ),
    }),
  );
  await page.route("**/api/v1/admin/projects/*", (route) => {
    admin.savedProject = route.request().postDataJSON();
    return route.fulfill({ json: admin.savedProject });
  });
});

Given(
  "it says the demo of {string} is on request",
  async ({ admin }, slug: string) => {
    admin.onRequest.push(slug);
  },
);

When("I edit the project {string}", async ({ admin }, title: string) => {
  await admin.editProject(title);
});

Then(
  "the {string} field reads {string}",
  async ({ admin }, label: string, value: string) => {
    await expect(admin.field(label)).toHaveValue(value);
  },
);

Then(
  "the admin API received a project whose {string} is {string}",
  async ({ admin }, key: string, value: string) => {
    await expect.poll(() => admin.savedProject).not.toBeNull();
    expect((admin.savedProject as Record<string, unknown>)[key]).toBe(value);
  },
);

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
