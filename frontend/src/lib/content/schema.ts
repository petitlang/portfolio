import { z } from "zod";
import education from "../../../content/education.json";
import experience from "../../../content/experience.json";
import journal from "../../../content/journal.json";
import languageDetails from "../../../content/language-details.json";
import opsTopology from "../../../content/ops-topology.json";
import profile from "../../../content/profile.json";
import projects from "../../../content/projects.json";
import skills from "../../../content/skills.json";
import { CATEGORIES, DEMO_ACCESS, JOURNAL_KINDS } from "./types";

/** Every translatable field must be filled in all three languages. */
export const i18nText = z.object({
  fr: z.string().min(1),
  en: z.string().min(1),
  zh: z.string().min(1),
});

const yearMonth = z.string().regex(/^\d{4}-\d{2}$/);
const url = z.url();
/** A file of the site itself, and what it shows. */
const siteImage = z.object({ src: z.string().startsWith("/"), alt: i18nText });

export const profileFile = z.object({
  fullName: z.string().min(1),
  headline: i18nText,
  about: i18nText,
  location: i18nText,
  openTo: i18nText,
  email: z.email(),
  phone: z.string().min(1),
  linkedinUrl: url,
  githubUrl: url,
  photo: siteImage.nullable(),
  languages: z.array(z.object({ name: i18nText, level: i18nText })).min(1),
});

/** What stands behind a level on the language tags: the certificate's scores. */
export const languageDetailsFile = z.array(
  z.object({
    /** The level as the profile writes it: "DELF B2". */
    level: i18nText,
    title: i18nText,
    facts: z.array(z.object({ label: i18nText, value: i18nText })).min(1),
  }),
);

export const experienceFile = z.array(
  z.object({
    id: z.string().min(1),
    organization: z.string().min(1),
    organizationNote: i18nText,
    role: i18nText,
    location: i18nText,
    start: yearMonth,
    end: yearMonth.nullable(),
    bullets: z.array(i18nText).min(1),
  }),
);

export const educationFile = z.array(
  z.object({
    id: z.string().min(1),
    school: z.string().min(1),
    degree: i18nText,
    detail: i18nText,
    start: z.string().regex(/^\d{4}$/),
    end: z.string().regex(/^\d{4}$/),
  }),
);

export const skillsFile = z.array(
  z.object({
    id: z.string().min(1),
    sortOrder: z.number().int(),
    name: i18nText,
    items: z.array(z.string().min(1)).min(1),
  }),
);

export const projectsFile = z.array(
  z
    .object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      sortOrder: z.number().int(),
      title: i18nText,
      tagline: i18nText,
      period: i18nText,
      categories: z.array(z.enum(CATEGORIES)).min(1).max(3),
      tags: z.array(z.string().min(1)),
      kind: z.enum(["live-demo", "case-study"]),
      featured: z.boolean(),
      demoUrl: z.union([url, z.string().startsWith("/")]).nullable(),
      demoAccess: z.enum(DEMO_ACCESS),
      opsNodeId: z.string().min(1).nullable(),
      role: i18nText,
      context: i18nText,
      sections: z.array(
        z.object({ heading: i18nText, paragraphs: z.array(i18nText).min(1) }),
      ),
      metrics: z.array(z.object({ label: i18nText, value: i18nText })),
      screenshots: z.array(siteImage),
      repoUrl: url.nullable(),
      team: z.array(
        z.strictObject({
          name: z.string().min(1),
          githubHandle: z.string().min(1).nullable(),
        }),
      ),
      confidential: z.boolean(),
    })
    .refine((p) => !(p.confidential && p.repoUrl !== null), {
      message: "confidential projects must not link a repository",
    }),
);

const httpsUrl = z.url({ protocol: /^https$/ });
const figure = z.strictObject({ amount: z.number().min(0), text: i18nText });

const journalEntry = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  projectSlug: z.string().min(1),
  sortOrder: z.number().int(),
  date: z
    .union([
      z.iso.date(),
      z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "expected YYYY-MM"),
    ])
    .nullable(),
  kind: z.enum(JOURNAL_KINDS),
  title: i18nText,
  gist: i18nText,
  situation: i18nText,
  reasoning: i18nText.nullable(),
  action: i18nText,
  result: i18nText.nullable(),
  lesson: i18nText.nullable(),
  highlight: z
    .union([
      z.strictObject({ label: i18nText, value: i18nText }),
      z.strictObject({ label: i18nText, before: figure, after: figure }),
    ])
    .nullable(),
  images: z
    .array(
      z.strictObject({
        src: z.union([httpsUrl, z.string().startsWith("/")]),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        alt: i18nText,
        caption: i18nText,
      }),
    )
    .max(2),
  links: z.array(z.strictObject({ label: i18nText, url: httpsUrl })),
  tags: z.array(z.string().min(1)),
});

/**
 * Journal entries, checked against the projects they belong to. Everything in
 * this file is public: drafts exist only in the API's database, and entries of
 * confidential projects link nothing. The admin API checks the same rules
 * (AdminJournalEntry and JournalAdminService in backend/).
 */
export function journalFile(
  projects: { slug: string; confidential: boolean }[],
) {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  return z.array(journalEntry).superRefine((entries, context) => {
    const seen = new Set<string>();
    entries.forEach((entry, index) => {
      const reject = (field: string, message: string) =>
        context.addIssue({ code: "custom", path: [index, field], message });
      const project = bySlug.get(entry.projectSlug);
      if (!project) {
        reject("projectSlug", `no project is called ${entry.projectSlug}`);
      }
      if (project?.confidential && entry.links.length > 0) {
        reject(
          "links",
          "confidential projects must not link anything from their journal",
        );
      }
      const key = `${entry.projectSlug}/${entry.id}`;
      if (seen.has(key)) reject("id", `${key} is used twice`);
      seen.add(key);
    });
  });
}

export const opsTopologyFile = z.object({
  nodes: z.array(
    z.object({
      id: z.string().min(1),
      label: i18nText,
      sublabel: i18nText,
      description: i18nText,
      kind: z.enum([
        "edge",
        "backend",
        "database",
        "monitoring",
        "demo",
        "external",
      ]),
      publicUrl: url.nullable(),
      position: z.object({ x: z.number(), y: z.number() }),
    }),
  ),
  edges: z.array(
    z.object({
      id: z.string().min(1),
      source: z.string().min(1),
      target: z.string().min(1),
      label: i18nText,
    }),
  ),
});

/** Raw fixture files with the schema each one must satisfy. */
export const fixtureFiles = {
  profile: { schema: profileFile, data: profile },
  "language-details": { schema: languageDetailsFile, data: languageDetails },
  experience: { schema: experienceFile, data: experience },
  education: { schema: educationFile, data: education },
  skills: { schema: skillsFile, data: skills },
  projects: { schema: projectsFile, data: projects },
  journal: { schema: journalFile(projects), data: journal },
  "ops-topology": { schema: opsTopologyFile, data: opsTopology },
};
