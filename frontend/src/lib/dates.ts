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
