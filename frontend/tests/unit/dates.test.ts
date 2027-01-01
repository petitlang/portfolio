import { describe, expect, test, vi } from "vitest";
import type { Locale } from "@/lib/content/types";
import { formatDay } from "@/lib/dates";

// The site's request config needs Next.js; the dates only need a locale.
vi.mock("next-intl/server", async () => {
  const { createFormatter } = await import("next-intl");
  return {
    getFormatter: async ({ locale }: { locale: Locale }) =>
      createFormatter({ locale, timeZone: "Europe/Paris" }),
  };
});

describe("formatDay", () => {
  test.each([
    ["fr", "2026-12-12", "12 déc. 2026"],
    ["en", "2026-12-12", "12 Dec 2026"],
    ["zh", "2026-12-12", "2026年12月12日"],
    ["fr", "2026-09", "sept. 2026"],
    ["en", "2026-09", "Sep 2026"],
    ["zh", "2026-09", "2026年9月"],
  ] as const)("%s writes %s as %s", async (locale, date, expected) => {
    expect(await formatDay(date, locale)).toBe(expected);
  });

  test("no date gives no text", async () => {
    expect(await formatDay(null, "fr")).toBeNull();
  });
});
