import { existsSync } from "node:fs";
import { afterEach, describe, expect, test } from "vitest";
import { getContentSource, localize } from "@/lib/content";
import { fixtureFiles } from "@/lib/content/schema";
import { CATEGORIES } from "@/lib/content/types";

const src = () => getContentSource();

describe("content fixtures", () => {
  test("every fixture file parses with its schema", () => {
    expect(Object.keys(fixtureFiles).sort()).toEqual(
      [
        "education",
        "experience",
        "journal",
        "language-details",
        "ops-topology",
        "profile",
        "projects",
        "skills",
      ].sort(),
    );
    for (const [name, { schema, data }] of Object.entries(fixtureFiles)) {
      const result = schema.safeParse(data);
      expect(result.success, `${name}: ${result.error?.message}`).toBe(true);
    }
  });

  test("live demos name the ops node that shows their status", () => {
    const nodeIds = new Set(
      fixtureFiles["ops-topology"].data.nodes.map((n) => n.id),
    );
    const projects = fixtureFiles.projects.data as {
      slug: string;
      kind: string;
      opsNodeId?: string | null;
    }[];
    for (const p of projects) {
      if (p.opsNodeId != null)
        expect(nodeIds.has(p.opsNodeId), p.slug).toBe(true);
    }
    const liveDemos = Object.fromEntries(
      projects
        .filter((p) => p.kind === "live-demo")
        .map((p) => [p.slug, p.opsNodeId]),
    );
    expect(liveDemos).toEqual({
      agendax: "agendax",
      "petitlang-fyi": "api",
      campusmart: "campusmart",
    });
  });

  test("a translation left empty is rejected", () => {
    const { schema, data } = fixtureFiles.profile;
    const broken = structuredClone(data) as { headline: { zh: string } };
    broken.headline.zh = "";
    expect(schema.safeParse(broken).success).toBe(false);
  });
});

describe("localize", () => {
  test("returns the requested language", () => {
    expect(localize({ fr: "a", en: "b", zh: "c" }, "zh")).toBe("c");
    expect(localize({ fr: "a", en: "b", zh: "c" }, "fr")).toBe("a");
  });
});

describe("fixture ContentSource", () => {
  afterEach(() => {
    delete process.env.CONTENT_SOURCE;
  });

  test("projects are sorted by sortOrder", async () => {
    const projects = await src().getProjects("en");
    const order = fixtureFiles.projects.data
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((p) => p.slug);
    expect(projects.map((p) => p.slug)).toEqual(order);
  });

  test("experiences are newest first", async () => {
    const starts = (await src().getExperiences("fr")).map((e) => e.start);
    expect(starts).toEqual([...starts].sort().reverse());
  });

  test("getProject returns null for unknown slug", async () => {
    expect(await src().getProject("nope", "fr")).toBeNull();
  });

  test("getProject localizes text fields", async () => {
    const zh = await src().getProject("gogodgo", "zh");
    const raw = fixtureFiles.projects.data.find((p) => p.slug === "gogodgo");
    expect(zh?.tagline).toBe(raw?.tagline.zh);
  });

  test("every project names one to three categories from the shared list", async () => {
    for (const project of await src().getProjects("en")) {
      expect(project.categories.length, project.slug).toBeGreaterThan(0);
      expect(project.categories.length, project.slug).toBeLessThanOrEqual(3);
      for (const category of project.categories) {
        expect(CATEGORIES, project.slug).toContain(category);
      }
    }
  });

  test("a category outside the shared list is rejected", () => {
    const [first] = fixtureFiles.projects.data as Record<string, unknown>[];
    const bad = [{ ...first, categories: ["blockchain"] }];
    expect(fixtureFiles.projects.schema.safeParse(bad).success).toBe(false);
  });

  // CampusMart lost its sign-in on 2027-01-01: no demo is on request any more.
  test("every demo is open to everyone", async () => {
    for (const p of await src().getProjects("en")) {
      expect(p.demoAccess, p.slug).toBe("public");
    }
    expect((await src().getProject("campusmart", "fr"))?.demoAccess).toBe(
      "public",
    );
  });

  test("a demo is either public or on request, and says which", () => {
    const [first] = fixtureFiles.projects.data as Record<string, unknown>[];
    const { schema } = fixtureFiles.projects;
    expect(
      schema.safeParse([{ ...first, demoAccess: "invite-only" }]).success,
    ).toBe(false);
    const { demoAccess: _demoAccess, ...unsaid } = first;
    expect(schema.safeParse([unsaid]).success).toBe(false);
  });

  test.each([
    [
      "fr",
      [
        "Génération du planning de la semaine",
        "Planning brouillon avec les places manquantes",
        "Services d'un salarié",
        "Rapport d'heures du mois",
      ],
    ],
    [
      "en",
      [
        "Generating the week's schedule",
        "Draft schedule with its unfilled shifts",
        "An employee's shifts",
        "Monthly hours report",
      ],
    ],
    [
      "zh",
      [
        "生成一周的排班",
        "排班草稿，标出还缺的人手",
        "员工自己的班次",
        "当月工时报表",
      ],
    ],
  ] as const)(
    "AgendaX shows four screens, described in %s",
    async (locale, descriptions) => {
      const project = await src().getProject("agendax", locale);
      expect(project?.screenshots).toEqual(
        [
          "/projects/agendax/planning-generer.webp",
          "/projects/agendax/planning-brouillon.webp",
          "/projects/agendax/mes-services.webp",
          "/projects/agendax/rapport-heures.webp",
        ].map((src, i) => ({ src, alt: descriptions[i] })),
      );
    },
  );

  test("only AgendaX has screenshots, and every one is a file of the site", async () => {
    for (const slug of await src().getProjectSlugs()) {
      const p = await src().getProject(slug, "en");
      if (slug !== "agendax") expect(p?.screenshots, slug).toEqual([]);
      for (const { src: file } of p?.screenshots ?? [])
        expect(existsSync(`public${file}`), file).toBe(true);
    }
  });

  test("a screenshot is an in-site path described in all three languages", () => {
    const [first] = fixtureFiles.projects.data as Record<string, unknown>[];
    const { schema } = fixtureFiles.projects;
    const withScreenshot = (screenshot: unknown) =>
      schema.safeParse([{ ...first, screenshots: [screenshot] }]).success;
    const alt = { fr: "a", en: "b", zh: "c" };
    expect(withScreenshot({ src: "/a.webp", alt })).toBe(true);
    expect(withScreenshot({ src: "https://example.com/a.webp", alt })).toBe(
      false,
    );
    expect(withScreenshot({ src: "/a.webp", alt: { ...alt, zh: "" } })).toBe(
      false,
    );
  });

  test("confidential projects have no repo link", async () => {
    for (const slug of await src().getProjectSlugs()) {
      const p = await src().getProject(slug, "en");
      if (p?.confidential) expect(p.repoUrl).toBeNull();
    }
    expect((await src().getProject("gogodgo", "en"))?.confidential).toBe(true);
  });

  test("team members carry only name and github handle", async () => {
    for (const slug of await src().getProjectSlugs()) {
      const p = await src().getProject(slug, "en");
      for (const member of p?.team ?? []) {
        expect(Object.keys(member).sort()).toEqual(["githubHandle", "name"]);
      }
    }
  });

  test("ops topology starts with every node in unknown status", async () => {
    const { nodes, edges } = await src().getOpsTopology("fr");
    expect(nodes.length).toBeGreaterThan(0);
    expect(nodes.every((n) => n.status === "unknown")).toBe(true);
    const ids = new Set(nodes.map((n) => n.id));
    for (const e of edges) {
      expect(ids.has(e.source) && ids.has(e.target), e.id).toBe(true);
    }
  });

  test("getContentSource rejects unknown source", () => {
    process.env.CONTENT_SOURCE = "nope";
    expect(() => getContentSource()).toThrow("Unknown CONTENT_SOURCE: nope");
  });
});
