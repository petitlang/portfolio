import { describe, expect, test } from "vitest";
import { filterByTag, tagOptions } from "@/features/projects/filter";

const projects = [
  { slug: "a", tags: ["Docker", "Spring Boot"] },
  { slug: "b", tags: ["Python"] },
  { slug: "c", tags: ["docker-compose", "Docker"] },
];

describe("tagOptions", () => {
  test("lists each technology once, alphabetically, with how many projects use it", () => {
    expect(tagOptions(projects, "en")).toEqual([
      { tag: "Docker", count: 2 },
      { tag: "docker-compose", count: 1 },
      { tag: "Python", count: 1 },
      { tag: "Spring Boot", count: 1 },
    ]);
  });
});

describe("filterByTag", () => {
  test("keeps only the projects that use the technology, in their original order", () => {
    expect(filterByTag(projects, "Docker").map((p) => p.slug)).toEqual([
      "a",
      "c",
    ]);
  });

  test("returns every project when no technology is chosen", () => {
    expect(filterByTag(projects, null)).toEqual(projects);
  });

  test("matches the technology name exactly", () => {
    expect(filterByTag(projects, "docker")).toEqual([]);
  });
});
