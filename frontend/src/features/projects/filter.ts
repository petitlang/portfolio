/** Technologies used across the projects, for the filter menu. */
export function tagOptions(projects: { tags: string[] }[], locale: string) {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tag of project.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const collator = new Intl.Collator(locale, { sensitivity: "base" });
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => collator.compare(a.tag, b.tag));
}

/** Projects that use `tag` (exact name), or all of them when `tag` is null. */
export function filterByTag<T extends { tags: string[] }>(
  projects: T[],
  tag: string | null,
): T[] {
  return tag === null
    ? projects
    : projects.filter((project) => project.tags.includes(tag));
}
