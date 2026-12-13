import { describe, expect, test } from "vitest";
import {
  fromFormValues,
  RESOURCE_NAMES,
  type ResourceName,
  toFormValues,
} from "@/features/admin/resources";
import education from "../../content/education.json";
import experience from "../../content/experience.json";
import topology from "../../content/ops-topology.json";
import profile from "../../content/profile.json";
import projects from "../../content/projects.json";
import skills from "../../content/skills.json";

/** Admin API shapes, built from the real content files. */
const samples: Record<ResourceName, unknown[]> = {
  profile: [profile],
  experiences: experience,
  education,
  skills,
  projects: projects.map(({ metrics: _metrics, ...p }) => ({
    ...p,
    published: true,
  })),
  metrics: projects.flatMap((p) =>
    p.metrics.map((m, i) => ({ id: i + 1, sortOrder: i + 1, ...m })),
  ),
  nodes: topology.nodes.map((n, i) => ({
    ...n,
    sortOrder: i + 1,
    containerName: i === 3 ? "portfolio-api" : null,
    deployed: n.id !== "campusmart",
  })),
  edges: topology.edges.map((e, i) => ({ ...e, sortOrder: i + 1 })),
};

describe("admin forms", () => {
  test("every resource has samples", () => {
    for (const name of RESOURCE_NAMES) {
      expect(samples[name].length, name).toBeGreaterThan(0);
    }
  });

  test.each(RESOURCE_NAMES)("%s round-trips through its form", (name) => {
    for (const item of samples[name]) {
      expect(fromFormValues(name, toFormValues(name, item))).toEqual({
        ok: true,
        value: item,
      });
    }
  });

  test("a nested list that is not valid JSON stays in the form with a message", () => {
    const form = toFormValues("profile", profile);
    form.languages = "[not json";
    const result = fromFormValues("profile", form);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.languages).toMatch(/JSON/);
    }
  });

  test("a project's demo access survives a save", () => {
    const campusmart = samples.projects.find(
      (p) => (p as { slug: string }).slug === "campusmart",
    );
    const form = toFormValues("projects", campusmart);
    expect(form.demoAccess).toBe("on-request");
    const result = fromFormValues("projects", form);
    expect(
      result.ok && (result.value as { demoAccess: unknown }).demoAccess,
    ).toBe("on-request");
  });

  // The list shows its first option when the value is empty: saving must send that option.
  test("a new project's choices start at the option the form shows", () => {
    const form = toFormValues("projects", {});
    expect(form.kind).toBe("live-demo");
    expect(form.demoAccess).toBe("public");
  });

  test("an empty optional field means null", () => {
    const form = toFormValues("experiences", experience[0]);
    form.end = "";
    const result = fromFormValues("experiences", form);
    expect(result.ok && (result.value as { end: unknown }).end).toBeNull();
  });

  test("translated fields get one input per language", () => {
    const form = toFormValues("profile", profile);
    expect(form["headline.fr"]).toBe(profile.headline.fr);
    expect(form["headline.en"]).toBe(profile.headline.en);
    expect(form["headline.zh"]).toBe(profile.headline.zh);
  });
});
