import { describe, expect, test } from "vitest";
import { getContentSource } from "@/lib/content";
import {
  alternates,
  pageMetadata,
  personJsonLd,
  sitemapEntries,
} from "@/lib/seo";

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

describe("sitemapEntries", () => {
  test("lists every page in every language with its language versions", () => {
    const entries = sitemapEntries(["gogodgo"]);
    // home, projects, one project, CV, ops panel: 5 pages in 3 languages
    expect(entries).toHaveLength(15);
    const page = entries.find(
      (e) => e.url === "https://petitlang.fyi/zh/projects/gogodgo/",
    );
    expect(page?.alternates?.languages).toEqual({
      fr: "https://petitlang.fyi/fr/projects/gogodgo/",
      en: "https://petitlang.fyi/en/projects/gogodgo/",
      zh: "https://petitlang.fyi/zh/projects/gogodgo/",
      "x-default": "https://petitlang.fyi/fr/projects/gogodgo/",
    });
  });
});

describe("sitemap entries of journals", () => {
  test("every journal entry is a page of its own, in every language", () => {
    const urls = sitemapEntries(
      ["gogodgo"],
      [{ slug: "gogodgo", entry: "on-device-distance" }],
    ).map((e) => e.url);
    // the 15 pages above, and one entry in 3 languages
    expect(urls).toHaveLength(18);
    for (const locale of ["fr", "en", "zh"]) {
      expect(urls).toContain(
        `https://petitlang.fyi/${locale}/projects/gogodgo/journal/on-device-distance/`,
      );
    }
  });
});

describe("pageMetadata", () => {
  test("gives a page its title, description, language links and link preview", async () => {
    const meta = await pageMetadata({
      title: "Projets",
      description: "Systèmes embarqués et applications web.",
      path: "/projects/",
      locale: "fr",
    });
    expect(meta.title).toBe("Projets");
    expect(meta.alternates?.canonical).toBe(
      "https://petitlang.fyi/fr/projects/",
    );
    expect(meta.openGraph).toMatchObject({
      title: "Projets · Mouzheng LI",
      description: "Systèmes embarqués et applications web.",
      url: "https://petitlang.fyi/fr/projects/",
      siteName: "Mouzheng LI",
      locale: "fr_FR",
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    });
  });

  test("an absolute title is used as is", async () => {
    const meta = await pageMetadata({
      title: "Mouzheng LI",
      absoluteTitle: true,
      description: "x",
      path: "/",
      locale: "zh",
    });
    expect(meta.title).toEqual({ absolute: "Mouzheng LI" });
    expect(meta.openGraph).toMatchObject({
      title: "Mouzheng LI",
      locale: "zh_CN",
    });
  });
});
