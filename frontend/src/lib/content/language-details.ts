import { localize } from "./localize";
import { fixtureFiles, languageDetailsFile } from "./schema";
import type { Locale } from "./types";

export interface LanguageDetails {
  title: string;
  facts: { label: string; value: string }[];
}

const certificates = languageDetailsFile.parse(
  fixtureFiles["language-details"].data,
);

/**
 * The scores and dates behind a level of the profile, or null. They are found
 * by the level itself, so a new score never shows an old certificate. The API
 * has no such field: both content sources share this file.
 */
export function languageDetails(
  level: string,
  locale: Locale,
): LanguageDetails | null {
  const found = certificates.find((c) => localize(c.level, locale) === level);
  if (!found) return null;
  return {
    title: localize(found.title, locale),
    facts: found.facts.map((fact) => ({
      label: localize(fact.label, locale),
      value: localize(fact.value, locale),
    })),
  };
}
