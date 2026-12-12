// After `next build`: Cloudflare answers an unknown address with the nearest
// 404.html. Move each language's /<locale>/404/ page to out/<locale>/404.html
// so a missing page under /en/ answers in English, inside the site layout.
import { existsSync, readdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out");
const moved = [];

for (const entry of readdirSync(out, { withFileTypes: true })) {
  const folder = path.join(out, entry.name, "404");
  const page = path.join(folder, "index.html");
  if (!entry.isDirectory() || !existsSync(page)) continue;
  renameSync(page, path.join(out, entry.name, "404.html"));
  rmSync(folder, { recursive: true, force: true });
  moved.push(entry.name);
}

if (moved.length === 0) {
  console.error(`localize-404: no <locale>/404/index.html under ${out}`);
  process.exit(1);
}
console.log(`localize-404: ${moved.sort().join(", ")}`);
