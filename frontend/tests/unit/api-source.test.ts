import { afterEach, describe, expect, test } from "vitest";
import { createApiClient } from "@/lib/api/client";
import { getContentSource } from "@/lib/content";
import { createApiSource } from "@/lib/content/api-source";
import { fixtureSource } from "@/lib/content/fixture-source";
import type { Locale } from "@/lib/content/types";

const BASE = "https://api.test";

type Reply = { status: number; body: unknown };

/** A fake API: answers from a route table and records every request path. */
function fakeApi(route: (path: string) => Reply) {
  const requests: string[] = [];
  const fetchImpl = async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const path = url.pathname + url.search;
    requests.push(path);
    const { status, body } = route(path);
    const type =
      status >= 400 ? "application/problem+json" : "application/json";
    return new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": type },
    });
  };
  const source = createApiSource(createApiClient(BASE, fetchImpl));
  return { source, requests };
}

async function profilePage(locale: Locale) {
  return {
    profile: await fixtureSource.getProfile(locale),
    experiences: await fixtureSource.getExperiences(locale),
    education: await fixtureSource.getEducation(locale),
    skills: await fixtureSource.getSkillGroups(locale),
  };
}

const notFound = {
  status: 404,
  body: { status: 404, title: "Not Found", detail: "No published project" },
};

describe("API content source", () => {
  test("reads the profile in the requested language", async () => {
    const page = await profilePage("zh");
    const { source, requests } = fakeApi(() => ({ status: 200, body: page }));

    expect(await source.getProfile("zh")).toEqual(
      await fixtureSource.getProfile("zh"),
    );
    expect(requests).toEqual(["/api/v1/profile?lang=zh"]);
  });

  test("one profile request serves profile, experiences, education and skills", async () => {
    const page = await profilePage("zh");
    const { source, requests } = fakeApi(() => ({ status: 200, body: page }));

    await source.getProfile("zh");
    expect(await source.getExperiences("zh")).toEqual(page.experiences);
    expect(await source.getEducation("zh")).toEqual(page.education);
    expect(await source.getSkillGroups("zh")).toEqual(page.skills);
    expect(requests).toHaveLength(1);
  });

  test("lists projects and their slugs", async () => {
    const list = await fixtureSource.getProjects("en");
    const { source, requests } = fakeApi(() => ({ status: 200, body: list }));

    expect(await source.getProjects("en")).toEqual(list);
    expect(await source.getProjectSlugs()).toEqual(list.map((p) => p.slug));
    expect(requests).toContain("/api/v1/projects?lang=en");
  });

  test("a missing project is null", async () => {
    const { source, requests } = fakeApi(() => notFound);

    expect(await source.getProject("nope", "en")).toBeNull();
    expect(requests).toEqual(["/api/v1/projects/nope?lang=en"]);
  });

  // Merging rebuilds the site before the API is upgraded on the home server.
  test("an API that does not know screenshots yet means there are none", async () => {
    const project = await fixtureSource.getProject("agendax", "en");
    const { screenshots: _screenshots, ...older } = { ...project };
    const { source } = fakeApi(() => ({ status: 200, body: older }));

    expect(await source.getProject("agendax", "en")).toEqual({
      ...older,
      screenshots: [],
    });
  });

  test("any other API error fails the build instead of publishing a half site", async () => {
    const { source } = fakeApi(() => ({
      status: 500,
      body: { status: 500, title: "Internal Server Error" },
    }));

    await expect(source.getProject("agendax", "en")).rejects.toThrow();
    await expect(source.getProfile("en")).rejects.toThrow();
  });

  test("reads a project's journal in the requested language", async () => {
    const list = await fixtureSource.getJournal("petitlang-fyi", "zh");
    const { source, requests } = fakeApi(() => ({ status: 200, body: list }));

    expect(list).toHaveLength(5);
    expect(await source.getJournal("petitlang-fyi", "zh")).toEqual(list);
    expect(requests).toEqual([
      "/api/v1/projects/petitlang-fyi/journal?lang=zh",
    ]);
  });

  test("reads one step of the journal", async () => {
    const id = "on-device-distance";
    const entry = await fixtureSource.getJournalEntry("gogodgo", id, "fr");
    const { source, requests } = fakeApi(() => ({ status: 200, body: entry }));

    expect(entry?.title).toBeTruthy();
    expect(await source.getJournalEntry("gogodgo", id, "fr")).toEqual(entry);
    expect(requests).toEqual([
      "/api/v1/projects/gogodgo/journal/on-device-distance?lang=fr",
    ]);
  });

  // The site may be rebuilt while the API online is still the one without journals.
  test("an API that knows no journal gives an empty one", async () => {
    const { source } = fakeApi(() => notFound);

    expect(await source.getJournal("petitlang-fyi", "en")).toEqual([]);
    expect(
      await source.getJournalEntry("petitlang-fyi", "nope", "en"),
    ).toBeNull();
  });

  test.each([500, 503, 429])(
    "a journal that fails with %i fails the build",
    async (status) => {
      const { source } = fakeApi(() => ({ status, body: { status } }));

      await expect(source.getJournal("petitlang-fyi", "en")).rejects.toThrow(
        `GET /api/v1/projects/petitlang-fyi/journal failed with HTTP ${status}`,
      );
      await expect(
        source.getJournalEntry("petitlang-fyi", "backend-online", "en"),
      ).rejects.toThrow(
        `GET /api/v1/projects/petitlang-fyi/journal/backend-online failed with HTTP ${status}`,
      );
    },
  );

  test("the topology keeps its structure but every status starts unknown", async () => {
    const topology = await fixtureSource.getOpsTopology("en");
    const live = {
      ...topology,
      nodes: topology.nodes.map((n) => ({ ...n, status: "up" })),
    };
    const { source } = fakeApi(() => ({ status: 200, body: live }));

    expect(await source.getOpsTopology("en")).toEqual(topology);
  });
});

describe("getContentSource", () => {
  afterEach(() => {
    delete process.env.CONTENT_SOURCE;
  });

  test("the API source needs a base URL", () => {
    process.env.CONTENT_SOURCE = "api";
    const saved = process.env.NEXT_PUBLIC_API_BASE_URL;
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
    try {
      expect(() => getContentSource()).toThrow(
        "NEXT_PUBLIC_API_BASE_URL is required when CONTENT_SOURCE=api",
      );
    } finally {
      if (saved !== undefined) process.env.NEXT_PUBLIC_API_BASE_URL = saved;
    }
  });
});
