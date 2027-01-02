import { describe, expect, test } from "vitest";
import { getContentSource } from "@/lib/content";
import { languageDetails } from "@/lib/content/language-details";

const LOCALES = ["fr", "en", "zh"] as const;

describe("details of the languages spoken", () => {
  test.each(LOCALES)(
    "%s: every language of the profile has some",
    async (l) => {
      const { languages } = await getContentSource().getProfile(l);
      const missing = languages.filter((x) => !languageDetails(x.level, l));
      expect(missing).toEqual([]);
    },
  );

  test("the TOEIC score on the tag is the sum of its two parts", () => {
    const facts = languageDetails("TOEIC 890/990", "en")?.facts ?? [];
    const points = (label: string) =>
      Number(facts.find((f) => f.label === label)?.value.split("/")[0]);
    expect(points("Listening") + points("Reading")).toBe(890);
    expect(points("Total score")).toBe(890);
  });

  // A new certificate must not show the details of the old one.
  test("a level without a certificate on file has no details", () => {
    expect(languageDetails("TOEIC 950/990", "en")).toBeNull();
  });
});
