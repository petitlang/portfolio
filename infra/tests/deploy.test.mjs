// Run: node --test "infra/tests/*.test.mjs"   (needs bash)
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const posix = (p) => p.replaceAll("\\", "/");

/** A throwaway copy of deploy.sh, as if on the server: a .env and the tag running now. */
function server() {
  const dir = mkdtempSync(join(tmpdir(), "deploy-"));
  copyFileSync(join(here, "..", "deploy.sh"), join(dir, "deploy.sh"));
  writeFileSync(join(dir, ".env"), "API_PORT=18080\nPOSTGRES_PASSWORD=x y\n");
  writeFileSync(join(dir, ".deployed-tag"), "old-sha\n");
  return dir;
}

function deploy(dir, args, env = {}) {
  return spawnSync("bash", [posix(join(dir, "deploy.sh")), ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: join(here, "stubs") + delimiter + process.env.PATH,
      STUB_LOG: posix(join(dir, "calls.log")),
      STUB_STATE: posix(join(dir, "running")),
      DEPLOY_POLL_SECONDS: "0",
      ...env,
    },
  });
}

const calls = (dir) => (existsSync(join(dir, "calls.log")) ? readFileSync(join(dir, "calls.log"), "utf8") : "");

test("a healthy release is recorded as deployed", () => {
  const dir = server();
  const run = deploy(dir, ["new-sha"]);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(readFileSync(join(dir, ".deployed-tag"), "utf8").trim(), "new-sha");
  assert.match(calls(dir), /compose pull api tag=new-sha/);
  assert.match(calls(dir), /compose up -d api tag=new-sha/);
});

test("a release that never becomes ready is rolled back", () => {
  const dir = server();
  const run = deploy(dir, ["new-sha"], { STUB_BAD_TAG: "new-sha" });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /rolled back to old-sha/);
  assert.match(calls(dir), /up -d api tag=new-sha[\s\S]*up -d api tag=old-sha/);
  assert.equal(readFileSync(join(dir, ".deployed-tag"), "utf8").trim(), "old-sha");
});

test("a tag is required", () => {
  const run = deploy(server(), []);
  assert.equal(run.status, 2);
  assert.match(run.stderr, /usage/);
});

test("a .env without API_PORT is reported, not silently fatal", () => {
  const dir = server();
  writeFileSync(join(dir, ".env"), "POSTGRES_PASSWORD=x\n");
  const run = deploy(dir, ["new-sha"]);
  assert.equal(run.status, 2);
  assert.match(run.stderr, /API_PORT is missing from \.env/);
});

test("both scripts are valid bash", () => {
  for (const script of ["deploy.sh", "backup.sh"]) {
    const check = spawnSync("bash", ["-n", posix(join(here, "..", script))], { encoding: "utf8" });
    assert.equal(check.status, 0, `${script}: ${check.stderr}`);
  }
});
