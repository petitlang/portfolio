import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { PROJECT_LOGOS } from "@/features/projects/logos";
import { getContentSource } from "@/lib/content";

test("every logo belongs to a project of the site", async () => {
  const slugs = await getContentSource().getProjectSlugs();
  expect(Object.keys(PROJECT_LOGOS).filter((s) => !slugs.includes(s))).toEqual(
    [],
  );
});

test("every logo is a file the site serves", () => {
  // Next.js serves src/app/icon.svg at /icon.svg; everything else is in public/.
  const missing = Object.values(PROJECT_LOGOS).filter(
    (src) => !existsSync(`public${src}`) && !existsSync(`src/app${src}`),
  );
  expect(missing).toEqual([]);
});

test("projects without a logo of their own have none", () => {
  for (const slug of ["campusmart", "pixanime", "handwriting-recognition"]) {
    expect(PROJECT_LOGOS[slug], slug).toBeUndefined();
  }
});
