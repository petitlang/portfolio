// After `next build`: the browser prefetches a page's parts from files named
// "__next.$d$locale.projects.__PAGE__.txt". On Windows, Next.js writes them as
// folders ("__next.$d$locale/projects/__PAGE__.txt"): the prefetch fails and
// some clicks end on an empty page. Give them the right names; a build on
// Linux already has them, and is left as it is.
import { readdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out");

function nameFiles(folder) {
  let named = 0;
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const inner = path.join(folder, entry.name);
    if (!entry.name.startsWith("__next.")) {
      named += nameFiles(inner);
      continue;
    }
    for (const file of readdirSync(inner, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!file.isFile()) continue;
      const from = path.join(file.parentPath, file.name);
      const name = path.relative(folder, from).split(path.sep).join(".");
      renameSync(from, path.join(folder, name));
      named += 1;
    }
    rmSync(inner, { recursive: true });
  }
  return named;
}

console.log(`name-prefetch-files: ${nameFiles(out)} renamed`);
