// Run: node --test backend/scripts/
import assert from "node:assert/strict";
import { test } from "node:test";
import { generateSeed, seedRows, sqlLiteral } from "./generate-seed.mjs";

const count = (sql, prefix) => sql.split("\n").filter((l) => l.startsWith(prefix)).length;

test("generating twice gives identical output", () => {
  assert.equal(generateSeed(), generateSeed());
});

test("one insert per fixture row, in dependency order", () => {
  const sql = generateSeed();
  assert.equal(count(sql, "INSERT INTO profile ("), 1);
  assert.equal(count(sql, "INSERT INTO experience ("), 4);
  assert.equal(count(sql, "INSERT INTO education ("), 2);
  assert.equal(count(sql, "INSERT INTO skill_group ("), 7);
  assert.equal(count(sql, "INSERT INTO ops_node ("), 10);
  assert.equal(count(sql, "INSERT INTO ops_edge ("), 9);
  assert.equal(count(sql, "INSERT INTO project ("), 10);
  const order = ["profile", "experience", "education", "skill_group", "ops_node", "ops_edge", "project", "project_metric"];
  const firstLine = (t) => sql.indexOf(`INSERT INTO ${t} (`);
  for (let i = 1; i < order.length; i++) {
    assert.ok(firstLine(order[i - 1]) < firstLine(order[i]), `${order[i - 1]} before ${order[i]}`);
  }
});

test("metrics keep their order as sort_order 1..n", () => {
  const metrics = seedRows().filter((r) => r.table === "project_metric" && r.values.project_slug === "gogodgo");
  assert.deepEqual(
    metrics.map((m) => m.values.sort_order),
    [1, 2, 3, 4],
  );
});

test("the confidential GOGODGO project links no repository", () => {
  const gogodgo = seedRows().find((r) => r.table === "project" && r.values.slug === "gogodgo");
  assert.equal(gogodgo.values.repo_url, null);
  assert.equal(sqlLiteral(null), "NULL");
});

test("apostrophes are escaped for SQL", () => {
  const sql = generateSeed();
  assert.ok(sql.includes("l''application"), "the French about text keeps its apostrophe, doubled");
  assert.ok(!sql.includes("l'application"));
  assert.equal(sqlLiteral("l'app"), "'l''app'");
});

test("output is LF-only and says it is generated", () => {
  const sql = generateSeed();
  assert.ok(!sql.includes("\r"));
  assert.ok(sql.startsWith("-- generated"));
});

test("projects keep the ops node that shows their status", () => {
  const row = (slug) => seedRows().find((r) => r.table === "project" && r.values.slug === slug);
  assert.equal(row("agendax").values.ops_node_key, "agendax");
  assert.equal(row("petitlang-fyi").values.ops_node_key, "api");
  assert.equal(row("gogodgo").values.ops_node_key, null);
});
