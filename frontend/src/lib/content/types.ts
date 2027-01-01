export const LOCALES = ["fr", "en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export type I18nText = Record<Locale, string>;

/** What kind of project something is, shown as a chip with an icon. */
export const CATEGORIES = [
  "web",
  "java",
  "python",
  "ai",
  "embedded",
  "security",
  "distributed",
  "data",
  "devops",
  "testing",
] as const;
export type Category = (typeof CATEGORIES)[number];

/** Whether anyone can open a demo, or it sits behind a sign-in and access is on request. */
export const DEMO_ACCESS = ["public", "on-request"] as const;
export type DemoAccess = (typeof DEMO_ACCESS)[number];

export interface Profile {
  fullName: string;
  headline: string;
  about: string;
  location: string;
  openTo: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  photo: { src: string; alt: string } | null;
  languages: { name: string; level: string }[];
}

export interface Experience {
  id: string;
  organization: string;
  organizationNote: string;
  role: string;
  location: string;
  /** YYYY-MM */
  start: string;
  /** YYYY-MM, or null while ongoing */
  end: string | null;
  bullets: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  detail: string;
  start: string;
  end: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  items: string[];
}

export interface ProjectSummary {
  slug: string;
  title: string;
  tagline: string;
  period: string;
  categories: Category[];
  tags: string[];
  kind: "live-demo" | "case-study";
  featured: boolean;
  /** Absolute URL, or an in-site path starting with "/" (gets the locale prefix). */
  demoUrl: string | null;
  demoAccess: DemoAccess;
  /** The ops node whose live status this project shows, if any. */
  opsNodeId: string | null;
}

export interface ProjectDetail extends ProjectSummary {
  role: string;
  context: string;
  sections: { heading: string; paragraphs: string[] }[];
  metrics: { label: string; value: string }[];
  /** Screens of the application; `src` is an in-site path starting with "/". */
  screenshots: { src: string; alt: string }[];
  repoUrl: string | null;
  team: { name: string; githubHandle: string | null }[];
  confidential: boolean;
}

export type NodeStatus =
  | "unknown"
  | "up"
  | "degraded"
  | "down"
  | "not-deployed";
export type NodeKind =
  | "edge"
  | "backend"
  | "database"
  | "monitoring"
  | "demo"
  | "external";

export interface ServiceNode {
  id: string;
  label: string;
  sublabel: string;
  /** One sentence on what the service does. */
  description: string;
  kind: NodeKind;
  publicUrl: string | null;
  position: { x: number; y: number };
  status: NodeStatus;
}

export interface ServiceEdge {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface OpsTopology {
  nodes: ServiceNode[];
  edges: ServiceEdge[];
}

export interface ContentSource {
  getProfile(locale: Locale): Promise<Profile>;
  /** Newest first. */
  getExperiences(locale: Locale): Promise<Experience[]>;
  /** Newest first. */
  getEducation(locale: Locale): Promise<Education[]>;
  getSkillGroups(locale: Locale): Promise<SkillGroup[]>;
  /** Ordered by sortOrder. */
  getProjects(locale: Locale): Promise<ProjectSummary[]>;
  getProject(slug: string, locale: Locale): Promise<ProjectDetail | null>;
  getProjectSlugs(): Promise<string[]>;
  getOpsTopology(locale: Locale): Promise<OpsTopology>;
}
