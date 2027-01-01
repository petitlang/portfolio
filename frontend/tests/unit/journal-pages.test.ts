import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { fixtureSource } from "@/lib/content/fixture-source";
import type { ContentSource } from "@/lib/content/types";
import { journalPages, journalParams, PLACEHOLDER } from "@/lib/journal-pages";

/** The real content, with a journal only for the projects named. */
function sourceWith(lengths: Record<string, number>): ContentSource {
  return {
    ...fixtureSource,
    getJournal: async (slug, locale) =>
      (await fixtureSource.getJournal("gogodgo", locale)).slice(
        0,
        lengths[slug] ?? 0,
      ),
  };
}

describe("journalPages", () => {
  test("an entry has a page when its project shows a timeline", async () => {
    const pages = await journalPages(sourceWith({ agendax: 3, pixanime: 2 }));
    expect(pages).toEqual([
      { slug: "agendax", entry: "esp32-s3-prototype" },
      { slug: "agendax", entry: "first-field-recordings" },
      { slug: "agendax", entry: "move-to-nrf54l15" },
    ]);
  });
});

describe("journalParams", () => {
  test("gives Next.js one placeholder when no project has a journal", async () => {
    // A static export refuses a dynamic route without a single page.
    expect(await journalParams(sourceWith({}))).toEqual([
      { slug: PLACEHOLDER, entry: PLACEHOLDER },
    ]);
  });

  test("gives the real pages, and no placeholder, otherwise", async () => {
    const source = sourceWith({ agendax: 3 });
    expect(await journalParams(source)).toEqual(await journalPages(source));
  });
});

describe("drop-placeholder-pages", () => {
  let out = "";
  afterEach(() => rmSync(out, { recursive: true, force: true }));

  test("removes the placeholder from the built site and nothing else", () => {
    out = mkdtempSync(path.join(tmpdir(), "site-"));
    const page = (...parts: string[]) => {
      const folder = path.join(out, ...parts);
      mkdirSync(folder, { recursive: true });
      writeFileSync(path.join(folder, "index.html"), "x");
      return folder;
    };
    const kept = [
      page("fr", "projects", "agendax"),
      page("fr", "projects", "gogodgo", "journal", "first"),
      page("zh", "ops"),
    ];
    for (const locale of ["fr", "en", "zh"]) {
      page(locale, "projects", PLACEHOLDER, "journal", PLACEHOLDER);
    }

    execFileSync("node", ["scripts/drop-placeholder-pages.mjs", out]);

    for (const locale of ["fr", "en", "zh"]) {
      const dropped = path.join(out, locale, "projects", PLACEHOLDER);
      expect(existsSync(dropped), dropped).toBe(false);
    }
    for (const folder of kept) {
      expect(existsSync(path.join(folder, "index.html")), folder).toBe(true);
    }
  });
});
