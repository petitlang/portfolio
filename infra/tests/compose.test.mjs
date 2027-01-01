// Run: node --test "infra/tests/*.test.mjs"   (needs the docker CLI with compose)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const infra = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(
  execFileSync(
    "docker",
    ["compose", "--env-file", ".env.example", "-f", "compose.yaml", "config", "--format", "json"],
    { cwd: infra, encoding: "utf8" },
  ),
);
const services = config.services;
const MiB = 1024 * 1024;

test("five services with this project's container names", () => {
  assert.deepEqual(Object.keys(services).sort(), ["api", "cadvisor", "node-exporter", "postgres", "prometheus"]);
  assert.deepEqual(
    Object.values(services).map((s) => s.container_name).sort(),
    ["portfolio-api", "portfolio-cadvisor", "portfolio-node-exporter", "portfolio-postgres", "portfolio-prometheus"],
  );
});

test("memory limits", () => {
  const limits = Object.fromEntries(Object.entries(services).map(([name, s]) => [name, Number(s.mem_limit)]));
  assert.deepEqual(limits, {
    api: 1024 * MiB,
    postgres: 512 * MiB,
    prometheus: 512 * MiB,
    "node-exporter": 64 * MiB,
    cadvisor: 256 * MiB,
  });
});

// The image sizes its heap as 75 % of the container's memory: left alone, the heap would grow
// with the limit and the container would sit above the 90 % "high memory" line again.
test("the API's heap stays at 576 MB whatever the container's limit", () => {
  assert.equal(services.api.environment.JAVA_TOOL_OPTIONS, "-Xmx576m");
});

test("only the API publishes a port, on 127.0.0.1, at API_PORT", () => {
  for (const [name, s] of Object.entries(services)) {
    if (name !== "api") assert.equal(s.ports, undefined, `${name} publishes a port`);
  }
  assert.equal(services.api.ports.length, 1);
  const [port] = services.api.ports;
  assert.equal(port.host_ip, "127.0.0.1");
  assert.equal(String(port.published), "18080");
  assert.equal(port.target, 8080);
});

test("every image is pinned", () => {
  for (const [name, s] of Object.entries(services)) {
    assert.match(s.image, /:[^:/]+$/, `${name} has no tag`);
    assert.doesNotMatch(s.image, /:latest$/, `${name} uses latest`);
  }
});

test("Prometheus keeps 30 days", () => {
  assert.ok(services.prometheus.command.includes("--storage.tsdb.retention.time=30d"));
});

test("the API gets the Access service token for the demos behind Cloudflare Access", () => {
  const env = services.api.environment;
  // The example leaves the token itself empty: only the real .env holds it.
  assert.equal(env.OPS_ACCESS_CLIENT_ID, "");
  assert.equal(env.OPS_ACCESS_CLIENT_SECRET, "");
  assert.equal(env.OPS_ACCESS_HOSTS, "ctf2.petitlang.fyi");
});

test("the database and the exporters stay on their own networks", () => {
  const nets = (name) => Object.keys(services[name].networks).sort();
  assert.deepEqual(nets("api"), ["back", "monitoring"]);
  assert.deepEqual(nets("postgres"), ["back"]);
  assert.deepEqual(nets("prometheus"), ["monitoring"]);
  assert.deepEqual(nets("node-exporter"), ["monitoring"]);
  assert.deepEqual(nets("cadvisor"), ["monitoring"]);
  assert.equal(config.networks.monitoring.internal, true);
});
