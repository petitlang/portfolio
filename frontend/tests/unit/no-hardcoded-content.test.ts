import { globSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { getContentSource } from "@/lib/content";

// Global constraint: personal content comes from the ContentSource only.
describe("source code", () => {
  test("no component or page hard-codes the owner's name or profile handles", async () => {
    const profile = await getContentSource().getProfile("en");
    const handles = [profile.linkedinUrl, profile.githubUrl].map(
      (url) => url.split("/").pop() ?? "",
    );
    const files = globSync("src/**/*.{ts,tsx}");
    const offenders = files.filter((file) => {
      const source = readFileSync(file, "utf8");
      return [profile.fullName, ...handles.map((h) => `"${h}"`)].some((text) =>
        source.includes(text),
      );
    });
    expect(offenders).toEqual([]);
  });
});
