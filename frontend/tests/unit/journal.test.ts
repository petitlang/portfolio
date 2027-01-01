import { describe, expect, test } from "vitest";
import {
  directionTo,
  entryPath,
  hasTimeline,
  isDimmed,
  isOngoing,
  kindsOf,
  latestEntry,
  neighbours,
  stepForKey,
  teaser,
} from "@/features/journal/journal";
import { getContentSource } from "@/lib/content";
import type { JournalEntrySummary, JournalKind } from "@/lib/content/types";
import { LOCALES } from "@/lib/content/types";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import zh from "../../messages/zh.json";

const entry = (
  id: string,
  kind: JournalKind = "milestone",
  date: string | null = "2026-12",
): JournalEntrySummary => ({ id, kind, date, title: id, gist: id });

const three = [entry("a", "decision"), entry("b", "problem"), entry("c")];

describe("hasTimeline", () => {
  test("a project needs three entries to show a timeline", () => {
    expect(hasTimeline([])).toBe(false);
    expect(hasTimeline(three.slice(0, 2))).toBe(false);
    expect(hasTimeline(three)).toBe(true);
  });
});

describe("latestEntry", () => {
  test("is the last entry", () => {
    expect(latestEntry(three)?.id).toBe("c");
  });

  test("never claims that an undated entry is the latest", () => {
    expect(latestEntry([...three, entry("d", "problem", null)])?.id).toBe("c");
  });

  test("without any date, is the last one told", () => {
    const undated = ["a", "b"].map((id) => entry(id, "milestone", null));
    expect(latestEntry(undated)?.id).toBe("b");
    expect(latestEntry([])).toBeNull();
  });
});

describe("teaser", () => {
  test("is what a project card says about the journal", () => {
    expect(teaser(three)).toEqual({ count: 3, latest: "c" });
  });

  test("a journal too short for a timeline is not announced", () => {
    expect(teaser(three.slice(0, 2))).toBeNull();
    expect(teaser([])).toBeNull();
  });
});

describe("filtering by kind", () => {
  test("offers only the kinds the journal has, always in the same order", () => {
    expect(kindsOf(three)).toEqual(["problem", "decision", "milestone"]);
    expect(kindsOf([entry("a"), entry("b")])).toEqual(["milestone"]);
  });

  test("dims the entries of every other kind, and none without a filter", () => {
    const dimmed = (kind: JournalKind | null) =>
      three.filter((e) => isDimmed(e, kind)).map((e) => e.id);
    expect(dimmed("problem")).toEqual(["a", "c"]);
    expect(dimmed(null)).toEqual([]);
  });
});

describe("neighbours", () => {
  test("gives the entries before and after", () => {
    const { index, previous, next } = neighbours(three, "b");
    expect([index, previous?.id, next?.id]).toEqual([1, "a", "c"]);
  });

  test("stops at both ends", () => {
    expect(neighbours(three, "a").previous).toBeNull();
    expect(neighbours(three, "c").next).toBeNull();
  });
});

describe("directionTo", () => {
  test("says which way the signal runs along the trace", () => {
    expect(directionTo(three, "a", "c")).toBe("journal-next");
    expect(directionTo(three, "c", "b")).toBe("journal-prev");
  });
});

describe("stepForKey", () => {
  const press = (key: string, more: object = {}) =>
    stepForKey({
      key,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      defaultPrevented: false,
      target: null,
      ...more,
    });
  const on = (tagName: string, isContentEditable = false) => ({
    target: { tagName, isContentEditable } as unknown as EventTarget,
  });

  test("the arrows lead to the previous and the next entry", () => {
    expect(press("ArrowLeft")).toBe("previous");
    expect(press("ArrowRight")).toBe("next");
    expect(press("ArrowDown")).toBeNull();
    expect(press("Enter")).toBeNull();
  });

  test("works while a link has the focus", () => {
    expect(press("ArrowRight", on("A"))).toBe("next");
  });

  test.each(["INPUT", "SELECT", "TEXTAREA"])(
    "leaves the arrows to a focused %s",
    (tagName) => {
      expect(press("ArrowRight", on(tagName))).toBeNull();
    },
  );

  test("leaves the arrows to editable text", () => {
    expect(press("ArrowLeft", on("DIV", true))).toBeNull();
  });

  test.each(["altKey", "ctrlKey", "metaKey", "shiftKey", "defaultPrevented"])(
    "ignores the arrows with %s: they belong to the browser or another control",
    (flag) => {
      expect(press("ArrowLeft", { [flag]: true })).toBeNull();
    },
  );
});

describe("isOngoing", () => {
  const PRESENT = { fr, en, zh };

  test.each(LOCALES)("reads the project's period in %s", async (locale) => {
    const present = PRESENT[locale].home.present;
    const projects = await getContentSource().getProjects(locale);
    const ongoing = projects
      .filter((p) => isOngoing(p.period, present))
      .map((p) => p.slug);
    expect(ongoing).toEqual(["gogodgo", "agendax", "petitlang-fyi"]);
  });
});

describe("entryPath", () => {
  test("is the entry's address, without language", () => {
    expect(entryPath("gogodgo", "on-device-distance")).toBe(
      "/projects/gogodgo/journal/on-device-distance/",
    );
  });
});
