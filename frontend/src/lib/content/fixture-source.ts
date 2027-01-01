import { localize } from "./localize";
import {
  educationFile,
  experienceFile,
  fixtureFiles,
  opsTopologyFile,
  profileFile,
  projectsFile,
  skillsFile,
} from "./schema";
import type {
  ContentSource,
  Locale,
  ProjectDetail,
  ProjectSummary,
} from "./types";

type ProjectRow = ReturnType<typeof projectsFile.parse>[number];

// Parsing here makes `next build` fail on invalid or untranslated content.
const data = {
  profile: profileFile.parse(fixtureFiles.profile.data),
  experience: experienceFile.parse(fixtureFiles.experience.data),
  education: educationFile.parse(fixtureFiles.education.data),
  skills: skillsFile.parse(fixtureFiles.skills.data),
  projects: projectsFile.parse(fixtureFiles.projects.data),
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
