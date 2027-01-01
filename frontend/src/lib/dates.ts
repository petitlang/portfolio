import { getFormatter } from "next-intl/server";
import type { Locale } from "@/lib/content/types";

/** "2025-11" → "nov. 2025" (fr), "Nov 2025" (en), "2025年11月" (zh). */
export async function formatMonth(yearMonth: string, locale: Locale) {
  const format = await getFormatter({ locale });
  return format.dateTime(new Date(`${yearMonth}-15T12:00:00Z`), {
    month: "short",
    year: "numeric",
  });
}

/**
 * A day or a month: "2026-12-12" → "12 déc. 2026" (fr), "12 Dec 2026" (en),
 * "2026年12月12日" (zh); "2026-12" → the month alone. No date, no text.
 */
export async function formatDay(date: string | null, locale: Locale) {
  if (date === null) return null;
  const month = await formatMonth(date.slice(0, 7), locale);
  const day = Number(date.slice(8));
  if (!day) return month;
  return locale === "zh" ? `${month}${day}日` : `${day} ${month}`;
}

/** Journal entries with their dates written out, for components in the browser. */
export async function withDateTexts<T extends { date: string | null }>(
  entries: T[],
  locale: Locale,
) {
  return Promise.all(
    entries.map(async (entry) => ({
      ...entry,
      dateText: await formatDay(entry.date, locale),
    })),
  );
}
