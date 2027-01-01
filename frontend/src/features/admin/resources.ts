/**
 * What the admin page edits: one field list per admin API resource, and the
 * conversion between API objects and flat form values (exact inverses).
 * Nested lists are edited as JSON text; a parse error stays in the form.
 */

export const RESOURCE_NAMES = [
  "profile",
  "experiences",
  "education",
  "skills",
  "projects",
  "metrics",
  "journal",
  "nodes",
  "edges",
] as const;
export type ResourceName = (typeof RESOURCE_NAMES)[number];

export type FieldKind =
  | "text"
  | "textarea"
  | "i18n"
  | "boolean"
  | "number"
  | "select"
  | "json";

export type FieldSpec = {
  /** Property path in the API object; dots reach into nested objects. */
  path: string;
  label: string;
  kind: FieldKind;
  /** Empty input means null; for translated fields, empty in every language. */
  nullable?: boolean;
  /** For JSON fields: what a new item starts with, instead of null. */
  start?: unknown;
  /** For translated fields: one textarea per language instead of an input. */
  multiline?: boolean;
  options?: readonly string[];
};

export type ResourceSpec = {
  title: string;
  /** Collection path, or the object's path when `single`. */
  path: string;
  single?: boolean;
  /** The property that identifies an item in its URL. */
  idKey?: string;
  /** The property shown in the item list (translated fields show their English text). */
  labelKey?: string;
  /** Whether visitors do not see this item: the list says so, and saving it rebuilds nothing. */
  isDraft?: (item: Record<string, unknown>) => boolean;
  fields: FieldSpec[];
};

export const LANGUAGES = ["fr", "en", "zh"] as const;

const i18n = (path: string, label: string, multiline = false): FieldSpec => ({
  path,
  label,
  kind: "i18n",
  multiline,
});
const i18nOrNull = (path: string, label: string): FieldSpec => ({
  ...i18n(path, label, true),
  nullable: true,
});
const text = (path: string, label: string, nullable = false): FieldSpec => ({
  path,
  label,
  kind: "text",
  nullable,
});
const json = (path: string, label: string, start?: unknown): FieldSpec => ({
  path,
  label,
  kind: "json",
  start,
});
const number = (path: string, label: string, nullable = false): FieldSpec => ({
  path,
  label,
  kind: "number",
  nullable,
});
const bool = (path: string, label: string): FieldSpec => ({
  path,
  label,
  kind: "boolean",
});

export const RESOURCES: Record<ResourceName, ResourceSpec> = {
  profile: {
    title: "Profile",
    path: "/api/v1/admin/profile",
    single: true,
    fields: [
      text("fullName", "Full name"),
      i18n("headline", "Headline"),
      i18n("about", "About", true),
      i18n("location", "Location"),
      i18n("openTo", "Looking for", true),
      text("email", "Email"),
      text("phone", "Phone"),
      text("linkedinUrl", "LinkedIn URL"),
      text("githubUrl", "GitHub URL"),
      json("photo", "Photo"),
      json("languages", "Languages"),
    ],
  },
  experiences: {
    title: "Experiences",
    path: "/api/v1/admin/experiences",
    idKey: "id",
    labelKey: "organization",
    fields: [
      text("id", "Id"),
      text("organization", "Organization"),
      i18n("organizationNote", "Organization note"),
      i18n("role", "Role"),
      i18n("location", "Location"),
      text("start", "Start (YYYY-MM)"),
      text("end", "End (YYYY-MM, empty while ongoing)", true),
      json("bullets", "Bullets"),
    ],
  },
  education: {
    title: "Education",
    path: "/api/v1/admin/education",
    idKey: "id",
    labelKey: "school",
    fields: [
      text("id", "Id"),
      text("school", "School"),
      i18n("degree", "Degree"),
      i18n("detail", "Detail", true),
      text("start", "Start (YYYY)"),
      text("end", "End (YYYY)"),
    ],
  },
  skills: {
    title: "Skills",
    path: "/api/v1/admin/skills",
    idKey: "id",
    labelKey: "name",
    fields: [
      text("id", "Id"),
      number("sortOrder", "Order"),
      i18n("name", "Name"),
      json("items", "Items"),
    ],
  },
  projects: {
    title: "Projects",
    path: "/api/v1/admin/projects",
    idKey: "slug",
    labelKey: "title",
    fields: [
      text("slug", "Slug"),
      number("sortOrder", "Order"),
      i18n("title", "Title"),
      i18n("tagline", "Tagline", true),
      i18n("period", "Period"),
      json("categories", "Categories"),
      json("tags", "Tags"),
      {
        path: "kind",
        label: "Kind",
        kind: "select",
        options: ["live-demo", "case-study"],
      },
      bool("featured", "Featured"),
      text("demoUrl", "Demo URL", true),
      {
        path: "demoAccess",
        label: "Demo access",
        kind: "select",
        options: ["public", "on-request"],
      },
      text("opsNodeId", "Ops node", true),
      i18n("role", "Role", true),
      i18n("context", "Context", true),
      json("sections", "Sections"),
      json("screenshots", "Screenshots"),
      text("repoUrl", "Repository URL", true),
      json("team", "Team"),
      bool("confidential", "Confidential"),
      bool("published", "Published"),
    ],
  },
  metrics: {
    title: "Metrics",
    path: "/api/v1/admin/projects/{project}/metrics",
    idKey: "id",
    labelKey: "label",
    fields: [
      number("id", "Id (empty for a new metric)", true),
      number("sortOrder", "Order"),
      i18n("label", "Label"),
      i18n("value", "Value"),
    ],
  },
  journal: {
    title: "Build journal",
    path: "/api/v1/admin/projects/{project}/journal",
    idKey: "id",
    labelKey: "title",
    isDraft: (entry) => entry.status !== "published",
    fields: [
      text("id", "Id (lower case and dashes, the end of its address)"),
      number("sortOrder", "Order"),
      {
        path: "status",
        label: "Status",
        kind: "select",
        options: ["draft", "published"],
      },
      text("date", "Date (YYYY-MM-DD or YYYY-MM, empty if not known)", true),
      {
        path: "kind",
        label: "Kind",
        kind: "select",
        options: ["feedback", "problem", "decision", "milestone"],
      },
      i18n("title", "Title"),
      i18n("gist", "Gist", true),
      i18n("situation", "What happened", true),
      i18nOrNull("reasoning", "How I judged it, optional"),
      i18n("action", "What I did", true),
      i18nOrNull("result", "Result, optional"),
      i18nOrNull("lesson", "What I learned, optional"),
      json(
        "highlight",
        "Number (null, or label with value, or label with before and after)",
      ),
      json("images", "Images", []),
      json("links", "Links", []),
      json("tags", "Tags", []),
    ],
  },
  nodes: {
    title: "Services",
    path: "/api/v1/admin/ops/nodes",
    idKey: "id",
    labelKey: "label",
    fields: [
      text("id", "Id"),
      number("sortOrder", "Order"),
      i18n("label", "Label"),
      i18n("sublabel", "Sublabel"),
      i18n("description", "Description", true),
      {
        path: "kind",
        label: "Kind",
        kind: "select",
        options: [
          "edge",
          "backend",
          "database",
          "monitoring",
          "demo",
          "external",
        ],
      },
      text("publicUrl", "Public URL", true),
      number("position.x", "Position x"),
      number("position.y", "Position y"),
      text("containerName", "Container (never shown publicly)", true),
      bool("deployed", "Deployed"),
    ],
  },
  edges: {
    title: "Connections",
    path: "/api/v1/admin/ops/edges",
    idKey: "id",
    labelKey: "id",
    fields: [
      text("id", "Id"),
      number("sortOrder", "Order"),
      text("source", "From service"),
      text("target", "To service"),
      i18n("label", "Label"),
    ],
  },
};

export type FormValues = Record<string, string | boolean>;
export type FormResult =
  | { ok: true; value: unknown }
  | { ok: false; errors: Record<string, string> };

function read(object: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (o, key) =>
        o === null || o === undefined
          ? undefined
          : (o as Record<string, unknown>)[key],
      object,
    );
}

function write(object: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split(".");
  let target = object;
  for (const key of keys.slice(0, -1)) {
    target[key] ??= {};
    target = target[key] as Record<string, unknown>;
  }
  target[keys[keys.length - 1]] = value;
}

/** The input key of one language of a translated field, e.g. "headline.zh". */
export const languageKey = (path: string, lang: string) => `${path}.${lang}`;

export function toFormValues(name: ResourceName, item: unknown): FormValues {
  const form: FormValues = {};
  for (const field of RESOURCES[name].fields) {
    const value = read(item, field.path);
    switch (field.kind) {
      case "i18n":
        for (const lang of LANGUAGES) {
          form[languageKey(field.path, lang)] = String(
            (value as Record<string, string> | undefined)?.[lang] ?? "",
          );
        }
        break;
      case "boolean":
        form[field.path] = value === true;
        break;
      case "json":
        form[field.path] = JSON.stringify(
          value ?? field.start ?? null,
          null,
          2,
        );
        break;
      case "select":
        // An empty list shows its first option: start from that option, so a save sends it.
        form[field.path] =
          value === null || value === undefined
            ? (field.options?.[0] ?? "")
            : String(value);
        break;
      default:
        form[field.path] =
          value === null || value === undefined ? "" : String(value);
    }
  }
  return form;
}

export function fromFormValues(
  name: ResourceName,
  form: FormValues,
): FormResult {
  const value: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const field of RESOURCES[name].fields) {
    const raw = form[field.path];
    switch (field.kind) {
      case "i18n": {
        const texts: Record<string, string> = {};
        for (const lang of LANGUAGES) {
          texts[lang] = String(form[languageKey(field.path, lang)] ?? "");
        }
        const empty = Object.values(texts).every((t) => t.trim() === "");
        write(value, field.path, empty && field.nullable ? null : texts);
        break;
      }
      case "boolean":
        write(value, field.path, raw === true);
        break;
      case "json":
        try {
          write(value, field.path, JSON.parse(String(raw)));
        } catch (e) {
          errors[field.path] = `Not valid JSON: ${(e as Error).message}`;
        }
        break;
      case "number": {
        const text = String(raw ?? "").trim();
        if (text === "" && field.nullable) {
          write(value, field.path, null);
        } else if (text === "" || Number.isNaN(Number(text))) {
          errors[field.path] = "Must be a number";
        } else {
          write(value, field.path, Number(text));
        }
        break;
      }
      default: {
        const text = String(raw ?? "");
        write(value, field.path, text === "" && field.nullable ? null : text);
      }
    }
  }
  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, value };
}
