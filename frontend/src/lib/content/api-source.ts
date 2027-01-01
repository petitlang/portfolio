import type { ApiClient } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import type { ContentSource, Locale } from "./types";

type ProfilePage = components["schemas"]["ProfilePage"];

/** Any error other than "not found" stops the build: better no site than half a site. */
function fail(what: string, response: Response): never {
  throw new Error(`${what} failed with HTTP ${response.status}`);
}

/**
 * Reads content from the Spring Boot API at build time. One profile request
 * per language serves the profile, experiences, education and skills.
 */
export function createApiSource(client: ApiClient): ContentSource {
  const profilePages = new Map<Locale, Promise<ProfilePage>>();

  const profilePage = (lang: Locale) => {
    let page = profilePages.get(lang);
    if (!page) {
      page = client
        .GET("/api/v1/profile", { params: { query: { lang } } })
        .then(
          ({ data, response }) => data ?? fail("GET /api/v1/profile", response),
        );
      page.catch(() => profilePages.delete(lang));
      profilePages.set(lang, page);
    }
    return page;
  };

  const projects = async (lang: Locale) => {
    const { data, response } = await client.GET("/api/v1/projects", {
      params: { query: { lang } },
    });
    return data ?? fail("GET /api/v1/projects", response);
  };

  return {
    getProfile: async (lang) => (await profilePage(lang)).profile,
    getExperiences: async (lang) => (await profilePage(lang)).experiences,
    getEducation: async (lang) => (await profilePage(lang)).education,
    getSkillGroups: async (lang) => (await profilePage(lang)).skills,
    getProjects: projects,
    async getProject(slug, lang) {
      const { data, response } = await client.GET("/api/v1/projects/{slug}", {
        params: { path: { slug }, query: { lang } },
      });
      if (response.status === 404) return null;
      const project = data ?? fail(`GET /api/v1/projects/${slug}`, response);
      // Merging rebuilds the site before the API is upgraded on the home
      // server: until then it answers without this field.
      return { ...project, screenshots: project.screenshots ?? [] };
    },
    async getProjectSlugs() {
      return (await projects("en")).map((p) => p.slug);
    },
    async getJournal(slug, lang) {
      const { data, response } = await client.GET(
        "/api/v1/projects/{slug}/journal",
        { params: { path: { slug }, query: { lang } } },
      );
      // An API from before the journals answers 404: the site then shows no timeline.
      if (response.status === 404) return [];
      return data ?? fail(`GET /api/v1/projects/${slug}/journal`, response);
    },
    async getJournalEntry(slug, id, lang) {
      const { data, response } = await client.GET(
        "/api/v1/projects/{slug}/journal/{entry}",
        { params: { path: { slug, entry: id }, query: { lang } } },
      );
      if (response.status === 404) return null;
      return (
        data ?? fail(`GET /api/v1/projects/${slug}/journal/${id}`, response)
      );
    },
    async getOpsTopology(lang) {
      const { data, response } = await client.GET("/api/v1/ops/topology", {
        params: { query: { lang } },
      });
      const topology = data ?? fail("GET /api/v1/ops/topology", response);
      // A status baked into static HTML would go stale: live status comes
      // from /api/v1/ops/status in the browser.
      return {
        ...topology,
        nodes: topology.nodes.map((n) => ({ ...n, status: "unknown" })),
      };
    },
  };
}
