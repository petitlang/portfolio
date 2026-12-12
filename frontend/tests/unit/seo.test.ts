import { describe, expect, test } from "vitest";
import { getContentSource } from "@/lib/content";
import { alternates, personJsonLd } from "@/lib/seo";

describe("alternates", () => {
  test("links every language version of the same page", () => {
    const result = alternates("/projects/gogodgo/", "en");
    expect(result.canonical).toBe("https://petitlang.fyi/en/projects/gogodgo/");
    expect(result.languages).toEqual({
      fr: "https://petitlang.fyi/fr/projects/gogodgo/",
      en: "https://petitlang.fyi/en/projects/gogodgo/",
      zh: "https://petitlang.fyi/zh/projects/gogodgo/",
      "x-default": "https://petitlang.fyi/fr/projects/gogodgo/",
    });
  });

  test("home page path keeps a single trailing slash", () => {
    expect(alternates("/", "zh").canonical).toBe("https://petitlang.fyi/zh/");
  });
});

describe("personJsonLd", () => {
  test("describes the site owner as a Person with contact links", async () => {
    const profile = await getContentSource().getProfile("fr");
    const ld = personJsonLd(profile, "fr");
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("Person");
    expect(ld.name).toBe("Mouzheng LI");
    expect(ld.email).toBe("mailto:mouzheng.li@petitlang.fyi");
    expect(ld.url).toBe("https://petitlang.fyi/fr/");
    expect(ld.sameAs).toEqual([
      "https://www.linkedin.com/in/mouzheng-li",
      "https://github.com/petitlang",
    ]);
  });
});
