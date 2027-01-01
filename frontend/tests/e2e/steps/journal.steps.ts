import { expect } from "@playwright/test";
import { Given, Then, When } from "../fixtures";

Given("scripts do not load", async ({ page }) => {
  await page.route(
    (url) => url.pathname.endsWith(".js"),
    (route) => route.abort(),
  );
});

Given("I asked my system for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

Then(
  "the card {string} announces {string} and {string}",
  async ({ journal }, project: string, name: string, latest: string) => {
    const strip = journal.strip(project);
    await expect(strip.getByText(name, { exact: true })).toBeVisible();
    await expect(strip.getByText(latest, { exact: true })).toBeVisible();
  },
);

Then(
  "the card {string} announces no journal",
  async ({ journal }, project: string) => {
    await expect(journal.card(project)).toBeVisible();
    await expect(journal.strip(project)).toHaveCount(0);
  },
);

Then(
  "the card {string} has one link, to {string}",
  async ({ journal }, project: string, href: string) => {
    const links = journal.card(project).getByRole("link");
    await expect(links).toHaveCount(1);
    await expect(links).toHaveAttribute("href", href);
  },
);

Then("the page shows no timeline", async ({ journal }) => {
  await expect(journal.timeline()).toHaveCount(0);
});

Then(
  "the timeline {string} shows these entries:",
  async ({ journal }, name: string, table) => {
    const rows = table.hashes() as {
      date: string;
      kind: string;
      title: string;
      gist: string;
    }[];
    await expect(journal.timeline(name)).toBeVisible();
    await expect(journal.entries.getByRole("heading")).toHaveText(
      rows.map((row) => row.title),
    );
    for (const row of rows) {
      const entry = journal.entry(row.title);
      await expect(entry.getByText(row.gist, { exact: true })).toBeVisible();
      await expect(entry.getByText(row.kind, { exact: true })).toBeVisible();
      await expect(entry.getByRole("time")).toHaveText(row.date);
    }
  },
);

Then("the timeline ends with {string}", async ({ journal }, text: string) => {
  await expect(journal.timeline().getByRole("listitem").last()).toHaveText(
    text,
  );
});

Then(
  "the timeline comes after {string} and before {string}",
  async ({ page }, before: string, after: string) => {
    const headings = await page
      .getByRole("main")
      .getByRole("heading", { level: 2 })
      .allTextContents();
    const at = headings.indexOf("Build journal");
    expect(headings[at - 1]).toBe(before);
    expect(headings[at + 1]).toBe(after);
  },
);

When(
  "I show only {string} in the timeline",
  async ({ journal }, kind: string) => {
    await journal.showOnly(kind);
  },
);

const FULL = 1;

Then("these entries stand out:", async ({ journal }, table) => {
  const bright = (table.hashes() as { entry: string }[]).map((r) => r.entry);
  for (const entry of await journal.entries.all()) {
    const title = (await entry.getByRole("heading").textContent()) ?? "";
    const opacity = () =>
      journal
        .face(entry)
        .evaluate((el) => Number(getComputedStyle(el).opacity));
    if (bright.includes(title)) await expect.poll(opacity).toBe(FULL);
    else await expect.poll(opacity, title).toBeLessThan(0.5);
  }
});

Then("every entry stands out", async ({ journal }) => {
  for (const entry of await journal.entries.all()) {
    await expect(journal.face(entry)).toHaveCSS("opacity", String(FULL));
  }
});

Then(
  "the timeline still has {int} entries",
  async ({ journal }, count: number) => {
    await expect(journal.entries).toHaveCount(count);
    for (const entry of await journal.entries.all()) {
      await expect(entry).toBeVisible();
    }
  },
);

Then(
  "the signal has not reached {string}",
  async ({ journal }, title: string) => {
    await expect(journal.signal(title)).toHaveCSS("opacity", "0");
  },
);

Then("the signal has reached {string}", async ({ journal }, title: string) => {
  await expect(journal.signal(title)).toHaveCSS("opacity", "1");
});

When("I scroll to the end of the timeline", async ({ journal }) => {
  await journal
    .timeline()
    .getByRole("listitem")
    .last()
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
});

When("I open the project {string}", async ({ journal }, title: string) => {
  await journal.card(title).getByRole("link").click();
});

When("I open the entry {string}", async ({ journal }, title: string) => {
  await journal.openEntry(title);
});

When(
  "I press Enter on the entry {string}",
  async ({ journal }, title: string) => {
    await journal.entryLink(title).press("Enter");
  },
);

Then("the entry tells:", async ({ journal }, table) => {
  await expect(journal.sections).toHaveText(
    (table.hashes() as { section: string }[]).map((row) => row.section),
  );
});

When("I go to the next entry", async ({ journal }) => {
  await journal.next.click();
});

When("I go to the previous entry", async ({ journal }) => {
  await journal.previous.click();
});

Then("there is no previous entry", async ({ journal }) => {
  await expect(journal.next).toBeVisible();
  await expect(journal.previous).toHaveCount(0);
});

Then("there is no next entry", async ({ journal }) => {
  await expect(journal.previous).toBeVisible();
  await expect(journal.next).toHaveCount(0);
});

When("I go back to the project", async ({ journal }) => {
  await journal.backToProject.click();
});

Then("the entry {string} is on screen", async ({ journal }, title: string) => {
  await expect(journal.entry(title)).toBeInViewport();
});

Then(
  "the timeline beside the entry marks {string}",
  async ({ journal }, title: string) => {
    await expect(journal.currentInRail).toHaveCount(1);
    await expect(journal.currentInRail).toContainText(title);
  },
);

Given("I keep an eye on the timeline beside the entry", async ({ journal }) => {
  await journal.watchRail();
});

Then("it is still the same timeline", async ({ journal }) => {
  expect(await journal.sameRail()).toBe(true);
});

Then(
  "both ends of the figure {string} stay on one line",
  async ({ journal }, label: string) => {
    const figure = journal.figure(label);
    for (const end of ["figure-before", "figure-after"]) {
      const lines = await figure
        .getByTestId(end)
        .evaluate((text) => text.getClientRects().length);
      expect(lines, end).toBe(1);
    }
  },
);

Then(
  "the figure {string} goes from {string} to {string}",
  async ({ journal }, label: string, before: string, after: string) => {
    const figure = journal.figure(label);
    await expect(figure.getByTestId("figure-before")).toHaveText(before);
    await expect(figure.getByTestId("figure-after")).toHaveText(after);
  },
);

Then("these pictures load:", async ({ journal }, table) => {
  for (const { caption } of table.hashes() as { caption: string }[]) {
    const picture = journal.picture(caption);
    await picture.scrollIntoViewIfNeeded();
    await expect
      .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
});

Given("an entry takes a second and a half to slide in", async ({ page }) => {
  await page.addStyleTag({
    content: `::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) {
      animation-duration: 1.5s !important;
    }`,
  });
});

When("I press {string} once", async ({ page }, key: string) => {
  await page.keyboard.press(key);
});

When("I press {string} twice", async ({ page }, key: string) => {
  await page.keyboard.press(key);
  await page.keyboard.press(key);
});

Then("nothing on the page is moving", async ({ journal }) => {
  await expect.poll(() => journal.runningAnimations()).toEqual([]);
});
