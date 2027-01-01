import { localize } from "./localize";
import {
  educationFile,
  experienceFile,
  fixtureFiles,
  journalFile,
  opsTopologyFile,
  profileFile,
  projectsFile,
  skillsFile,
} from "./schema";
import type {
  ContentSource,
  JournalEntry,
  JournalEntrySummary,
  JournalHighlight,
  Locale,
  ProjectDetail,
  ProjectSummary,
} from "./types";

type ProjectRow = ReturnType<typeof projectsFile.parse>[number];
type JournalRow = ReturnType<ReturnType<typeof journalFile>["parse"]>[number];

// Parsing here makes `next build` fail on invalid or untranslated content.
const projects = projectsFile.parse(fixtureFiles.projects.data);
const data = {
  profile: profileFile.parse(fixtureFiles.profile.data),
  experience: experienceFile.parse(fixtureFiles.experience.data),
  education: educationFile.parse(fixtureFiles.education.data),
  skills: skillsFile.parse(fixtureFiles.skills.data),
  projects,
  journal: journalFile(projects).parse(fixtureFiles.journal.data),
  ops: opsTopologyFile.parse(fixtureFiles["ops-topology"].data),
};

const newestFirst = <T extends { start: string }>(rows: T[]) =>
  [...rows].sort((a, b) => b.start.localeCompare(a.start));

function toSummary(p: ProjectRow, l: Locale): ProjectSummary {
  return {
    slug: p.slug,
    title: localize(p.title, l),
    tagline: localize(p.tagline, l),
    period: localize(p.period, l),
    categories: p.categories,
    tags: p.tags,
    kind: p.kind,
    featured: p.featured,
    demoUrl: p.demoUrl,
    demoAccess: p.demoAccess,
    opsNodeId: p.opsNodeId,
  };
}

function toDetail(p: ProjectRow, l: Locale): ProjectDetail {
  return {
    ...toSummary(p, l),
    role: localize(p.role, l),
    context: localize(p.context, l),
    sections: p.sections.map((s) => ({
      heading: localize(s.heading, l),
      paragraphs: s.paragraphs.map((t) => localize(t, l)),
    })),
    metrics: p.metrics.map((m) => ({
      label: localize(m.label, l),
      value: localize(m.value, l),
    })),
    screenshots: p.screenshots.map((s) => ({
      src: s.src,
      alt: localize(s.alt, l),
    })),
    repoUrl: p.repoUrl,
    team: p.team.map((m) => ({ name: m.name, githubHandle: m.githubHandle })),
    confidential: p.confidential,
  };
}

function toEntrySummary(e: JournalRow, l: Locale): JournalEntrySummary {
  return {
    id: e.id,
    date: e.date,
    kind: e.kind,
    title: localize(e.title, l),
    gist: localize(e.gist, l),
  };
}

function toHighlight(
  h: NonNullable<JournalRow["highlight"]>,
  l: Locale,
): JournalHighlight {
  const label = localize(h.label, l);
  if ("value" in h) return { label, value: localize(h.value, l) };
  return {
    label,
    before: { amount: h.before.amount, text: localize(h.before.text, l) },
    after: { amount: h.after.amount, text: localize(h.after.text, l) },
  };
}

function toEntry(e: JournalRow, l: Locale): JournalEntry {
  return {
    ...toEntrySummary(e, l),
    situation: localize(e.situation, l),
    reasoning: e.reasoning && localize(e.reasoning, l),
    action: localize(e.action, l),
    result: e.result && localize(e.result, l),
    lesson: e.lesson && localize(e.lesson, l),
    highlight: e.highlight && toHighlight(e.highlight, l),
    images: e.images.map((i) => ({
      src: i.src,
      width: i.width,
      height: i.height,
      alt: localize(i.alt, l),
      caption: localize(i.caption, l),
    })),
    links: e.links.map((x) => ({ label: localize(x.label, l), url: x.url })),
    tags: e.tags,
  };
}

export const fixtureSource: ContentSource = {
  async getProfile(l) {
    const p = data.profile;
    return {
      fullName: p.fullName,
      headline: localize(p.headline, l),
      about: localize(p.about, l),
      location: localize(p.location, l),
      openTo: localize(p.openTo, l),
      email: p.email,
      phone: p.phone,
      linkedinUrl: p.linkedinUrl,
      githubUrl: p.githubUrl,
      photo: p.photo
        ? { src: p.photo.src, alt: localize(p.photo.alt, l) }
        : null,
      languages: p.languages.map((x) => ({
        name: localize(x.name, l),
        level: localize(x.level, l),
      })),
    };
  },
  async getExperiences(l) {
    return newestFirst(data.experience).map((e) => ({
      id: e.id,
      organization: e.organization,
      organizationNote: localize(e.organizationNote, l),
      role: localize(e.role, l),
      location: localize(e.location, l),
      start: e.start,
      end: e.end,
      bullets: e.bullets.map((b) => localize(b, l)),
    }));
  },
  async getEducation(l) {
    return newestFirst(data.education).map((e) => ({
      id: e.id,
      school: e.school,
      degree: localize(e.degree, l),
      detail: localize(e.detail, l),
      start: e.start,
      end: e.end,
    }));
  },
  async getSkillGroups(l) {
    return [...data.skills]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((s) => ({ id: s.id, name: localize(s.name, l), items: s.items }));
  },
  async getProjects(l) {
    return [...data.projects]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((p) => toSummary(p, l));
  },
  async getProject(slug, l) {
    const p = data.projects.find((x) => x.slug === slug);
    return p ? toDetail(p, l) : null;
  },
  async getProjectSlugs() {
    return data.projects.map((p) => p.slug);
  },
  async getJournal(projectSlug, l) {
    return data.journal
      .filter((e) => e.projectSlug === projectSlug)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((e) => toEntrySummary(e, l));
  },
  async getJournalEntry(projectSlug, id, l) {
    const e = data.journal.find(
      (x) => x.projectSlug === projectSlug && x.id === id,
    );
    return e ? toEntry(e, l) : null;
  },
  async getOpsTopology(l) {
    return {
      nodes: data.ops.nodes.map((n) => ({
        id: n.id,
        label: localize(n.label, l),
        sublabel: localize(n.sublabel, l),
        description: localize(n.description, l),
        kind: n.kind,
        publicUrl: n.publicUrl,
        position: n.position,
        status: "unknown" as const,
      })),
      edges: data.ops.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: localize(e.label, l),
      })),
    };
  },
};
