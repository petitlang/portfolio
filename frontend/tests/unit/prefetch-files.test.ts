import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

/*
 * The browser asks for "__next.$d$locale.projects.__PAGE__.txt". A build on
 * Windows writes "__next.$d$locale/projects/__PAGE__.txt" instead: every
 * prefetch then fails, and some clicks end on an empty page.
 */
describe("name-prefetch-files", () => {
  let out = "";
  const write = (file: string, text: string) => {
    mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
    writeFileSync(path.join(out, file), text);
  };
  const read = (file: string) => readFileSync(path.join(out, file), "utf8");
  const run = () =>
    execFileSync("node", ["scripts/name-prefetch-files.mjs", out]);

  beforeEach(() => {
    out = mkdtempSync(path.join(tmpdir(), "site-"));
  });
  afterEach(() => rmSync(out, { recursive: true, force: true }));

  test("gives a Windows build the names the browser asks for", () => {
    write("en/projects/__next.$d$locale/projects/__PAGE__.txt", "list");
    write("en/projects/a/__next.$d$locale/projects/$d$slug.txt", "layout");
    write("en/projects/a/__next.$d$locale/projects/$d$slug/__PAGE__.txt", "a");
    run();
    expect(read("en/projects/__next.$d$locale.projects.__PAGE__.txt")).toBe(
      "list",
    );
    expect(read("en/projects/a/__next.$d$locale.projects.$d$slug.txt")).toBe(
      "layout",
    );
    expect(
      read("en/projects/a/__next.$d$locale.projects.$d$slug.__PAGE__.txt"),
    ).toBe("a");
    expect(existsSync(path.join(out, "en/projects/__next.$d$locale"))).toBe(
      false,
    );
  });

  test("leaves a Linux build as it is", () => {
    write("en/__next.$d$locale.__PAGE__.txt", "home");
    write("en/index.html", "page");
    write("_next/static/app.js", "code");
    run();
    expect(read("en/__next.$d$locale.__PAGE__.txt")).toBe("home");
    expect(read("en/index.html")).toBe("page");
    expect(read("_next/static/app.js")).toBe("code");
  });
});
