import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { fixtureSource } from "@/lib/content/fixture-source";
import { fixtureFiles, journalFile } from "@/lib/content/schema";
import { LOCALES } from "@/lib/content/types";

const PROJECTS = [
  { slug: "open-project", confidential: false },
  { slug: "client-project", confidential: true },
];

const text = (value: string) => ({ fr: value, en: value, zh: value });

/** A complete, valid entry; each test changes the one field it is about. */
function entry(changes: Record<string, unknown> = {}) {
  return {
    id: "first-step",
    projectSlug: "open-project",
    sortOrder: 1,
    date: "2026-12-12",
    kind: "decision",
    title: text("title"),
    gist: text("gist"),
    situation: text("situation"),
    reasoning: null,
    action: text("action"),
    result: text("result"),
    lesson: null,
    highlight: null,
    images: [],
    links: [],
    tags: [],
    ...changes,
  };
}

const check = (...entries: unknown[]) =>
  journalFile(PROJECTS).safeParse(entries);
const accepted = (...entries: unknown[]) => check(...entries).success;

describe("journal file", () => {
  test("accepts a complete entry", () => {
    expect(check(entry()).error?.message).toBeUndefined();
  });

  test.each(LOCALES)("rejects a gist left empty in %s", (locale) => {
    expect(accepted(entry({ gist: { ...text("gist"), [locale]: "" } }))).toBe(
      false,
    );
  });

  test("rejects an entry of a project that does not exist", () => {
    expect(accepted(entry({ projectSlug: "nowhere" }))).toBe(false);
  });

  test("rejects the same id twice in one project, not across projects", () => {
    const other = entry({ projectSlug: "client-project" });
    expect(accepted(entry(), entry({ sortOrder: 2 }))).toBe(false);
    expect(accepted(entry(), other)).toBe(true);
  });

  test.each(["Majuscule", "under_score", "with space", "-lead", "accentué"])(
    "rejects the id %s: it is part of the page address",
    (id) => {
      expect(accepted(entry({ id }))).toBe(false);
    },
  );

  test.each(["2026-12-12", "2026-12", null])("accepts the date %s", (date) => {
    expect(accepted(entry({ date }))).toBe(true);
  });

  test.each(["2026", "2026-13", "2026-00", "2026-02-30", "12/12/2026", ""])(
    "rejects the date “%s”",
    (date) => {
      expect(accepted(entry({ date }))).toBe(false);
    },
  );

  test("rejects a kind outside the four shared ones", () => {
    expect(accepted(entry({ kind: "feedback" }))).toBe(true);
    expect(accepted(entry({ kind: "gossip" }))).toBe(false);
  });

  test("what is not known stays null; what happened and what I did are required", () => {
    for (const field of ["reasoning", "result", "lesson"]) {
      expect(accepted(entry({ [field]: null })), field).toBe(true);
      expect(accepted(entry({ [field]: text("") })), field).toBe(false);
    }
    for (const field of ["situation", "action"]) {
      expect(accepted(entry({ [field]: null })), field).toBe(false);
    }
  });

  test("a figure is either one value or a before and an after", () => {
    const label = text("Distance error");
    const before = { amount: 24, text: text("24%") };
    const after = { amount: 9.5, text: text("9.5%") };
    const ok = (highlight: unknown) => accepted(entry({ highlight }));
    expect(ok({ label, value: text("179") })).toBe(true);
    expect(ok({ label, before, after })).toBe(true);
    expect(ok({ label, before })).toBe(false);
    expect(ok({ label, value: text("179"), before, after })).toBe(false);
  });

  test("an entry shows two pictures at most", () => {
    const image = {
      src: "/journal/a.webp",
      width: 4,
      height: 3,
      alt: text("alt"),
      caption: text("caption"),
    };
    expect(accepted(entry({ images: [image, image] }))).toBe(true);
    expect(accepted(entry({ images: [image, image, image] }))).toBe(false);
  });

  test.each([
    ["/journal/a.webp", true],
    ["https://assets.petitlang.fyi/a.webp", true],
    ["http://example.com/a.webp", false],
    ["a.webp", false],
  ])("the picture address %s is accepted: %s", (src, expected) => {
    const alt = text("alt");
    const image = { src, width: 4, height: 3, alt, caption: alt };
    expect(accepted(entry({ images: [image] }))).toBe(expected);
  });

  test.each([
    ["https://github.com/x/y/pull/1", true],
    ["http://github.com/x/y/pull/1", false],
    ["javascript:alert(1)", false],
  ])("the link %s is accepted: %s", (url, expected) => {
    const links = [{ label: text("PR"), url }];
    expect(accepted(entry({ links }))).toBe(expected);
  });

  test("an entry of a confidential project carries no link", () => {
    const links = [{ label: text("PR"), url: "https://github.com/x/y/pull/1" }];
    expect(accepted(entry({ links }))).toBe(true);
    const secret = entry({ projectSlug: "client-project", links });
    const result = check(secret);
    expect(result.success).toBe(false);
    expect(result.error?.message).toContain(
      "confidential projects must not link anything from their journal",
    );
    expect(accepted({ ...secret, links: [] })).toBe(true);
  });
});

describe("published journal", () => {
  const ids = async (slug: string) =>
    (await fixtureSource.getJournal(slug, "en")).map((e) => e.id);

  test("every journal tells its steps in order", async () => {
    expect(await ids("petitlang-fyi")).toEqual([
      "choosing-the-architecture",
      "new-look-the-same-day",
      "explorable-diagram",
      "backend-online",
      "status-light-that-lied",
    ]);
    expect(await ids("gogodgo")).toEqual([
      "esp32-s3-prototype",
      "first-field-recordings",
      "move-to-nrf54l15",
      "shenzhen-suppliers",
      "fifteen-volume-specification",
      "battery-life-conditions",
      "on-device-distance",
    ]);
    expect(await ids("agendax")).toEqual([
      "schedule-on-the-punch-clock",
      "kitchen-needs-counted-twice",
      "fair-hours",
    ]);
  });

  test("a project without a journal has no entry", async () => {
    expect(await ids("campusmart")).toEqual([]);
    expect(
      await fixtureSource.getJournalEntry("campusmart", "nope", "en"),
    ).toBeNull();
  });

  test("an entry reads in the requested language", async () => {
    const id = "status-light-that-lied";
    const titles = await Promise.all(
      LOCALES.map(
        async (l) =>
          (await fixtureSource.getJournalEntry("petitlang-fyi", id, l))?.title,
      ),
    );
    expect(titles).toEqual([
      "Le voyant d'état mentait",
      "The status light was lying",
      "状态灯说谎",
    ]);
  });

  test("the same id in another project is not found", async () => {
    expect(
      await fixtureSource.getJournalEntry(
        "gogodgo",
        "status-light-that-lied",
        "en",
      ),
    ).toBeNull();
  });

  test("GOGODGO's entries link nowhere, and speak of a partner, not a client", async () => {
    for (const locale of LOCALES) {
      for (const id of await ids("gogodgo")) {
        const e = await fixtureSource.getJournalEntry("gogodgo", id, locale);
        expect(e?.links, id).toEqual([]);
        expect(JSON.stringify(e), id).not.toMatch(/client|客户/i);
      }
      const project = await fixtureSource.getProject("gogodgo", locale);
      expect(JSON.stringify(project)).not.toMatch(/client|客户/i);
    }
  });

  test("every picture of the site exists in public/", () => {
    const entries = fixtureFiles.journal.data as {
      images: { src: string }[];
    }[];
    const pictures = entries
      .flatMap((e) => e.images.map((i) => i.src))
      .filter((src) => src.startsWith("/"));
    expect(pictures.length).toBeGreaterThan(0);
    for (const src of pictures)
      expect(existsSync(`public${src}`), src).toBe(true);
  });
});
