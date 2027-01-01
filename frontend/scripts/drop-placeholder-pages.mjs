// After `next build`: a site without a single journal is built with a
// placeholder entry, out/<locale>/projects/_/ (see src/lib/journal-pages.ts).
// Nobody should be able to open it.
import { existsSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out");
const dropped = [];

for (const entry of readdirSync(out, { withFileTypes: true })) {
  const placeholder = path.join(out, entry.name, "projects", "_");
  if (!entry.isDirectory() || !existsSync(placeholder)) continue;
  rmSync(placeholder, { recursive: true });
  dropped.push(entry.name);
}

console.log(`drop-placeholder-pages: ${dropped.sort().join(", ") || "none"}`);
