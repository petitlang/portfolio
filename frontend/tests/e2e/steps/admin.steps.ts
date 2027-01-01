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

const badRequest = (refusal: { field: string; message: string }) => ({
  status: 400,
  contentType: "application/problem+json",
  json: { status: 400, title: "Bad Request", errors: [refusal] },
});
const i18n = (en: string) => ({ fr: en, en, zh: en });
/** A project's journal as the admin API lists it: the content file, and one draft. */
const adminJournal = (project: string) => [
  ...(
    JSON.parse(readFileSync("content/journal.json", "utf8")) as {
      projectSlug: string;
    }[]
  )
    .filter((entry) => entry.projectSlug === project)
    .map(({ projectSlug: _slug, ...entry }) => ({
      ...entry,
      status: "published",
    })),
  {
    id: "client-feedback",
    sortOrder: 6,
    date: "2026-12",
    kind: "feedback",
    title: i18n("A client wrote back"),
    gist: i18n("The export was missing something"),
    situation: i18n("The export was missing something"),
    reasoning: null,
    action: i18n("I added it"),
    result: null,
    lesson: null,
    highlight: null,
    images: [],
    links: [],
    tags: [],
    status: "draft",
  },
];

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
      return route.fulfill(badRequest(admin.refusal));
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
  await page.route("**/api/v1/admin/projects/*/journal", (route) => {
    const project = route.request().url().split("/").at(-2) ?? "";
    return route.fulfill({ json: adminJournal(project) });
  });
  await page.route("**/api/v1/admin/projects/*/journal/*", (route) => {
    const request = route.request();
    admin.savedJournalEntry = {
      path: new URL(request.url()).pathname,
      body: request.postDataJSON(),
    };
    return admin.refusal
      ? route.fulfill(badRequest(admin.refusal))
      : route.fulfill({ json: admin.savedJournalEntry.body });
  });
  await page.route("**/api/v1/admin/projects/*", (route) => {
    admin.savedProject = route.request().postDataJSON();
    return route.fulfill({ json: admin.savedProject });
  });
});

Given(
  "the admin API refuses journal saves because {string} {string}",
  async ({ admin }, field: string, message: string) => {
    admin.refusal = { field, message };
  },
);

When(
  "I edit the journal entry {string} of {string}",
  async ({ admin }, title: string, project: string) => {
    await admin.editJournalEntry(title, project);
  },
);

When(
  "I start a new journal entry of {string}",
  async ({ admin }, project: string) => {
    await admin.newJournalEntry(project);
  },
);

When(
  "I choose {string} as {string}",
  async ({ admin }, option: string, label: string) => {
    await admin.field(label).selectOption(option);
  },
);

Then(
  "the admin API received the journal entry {string} of {string} as {string}",
  async ({ admin }, id: string, project: string, status: string) => {
    await expect
      .poll(() => admin.savedJournalEntry?.path)
      .toBe(`/api/v1/admin/projects/${project}/journal/${id}`);
    expect(admin.savedJournalEntry?.body).toMatchObject({ id, status });
  },
);

Then("the admin page says {string}", async ({ page }, text: string) => {
  await expect(
    page.getByRole("status").filter({ hasText: text }),
  ).toBeVisible();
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
