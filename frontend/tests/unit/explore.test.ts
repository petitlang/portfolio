import { describe, expect, test } from "vitest";
import { connectionsOf, highlightFor } from "@/features/ops/explore";
import { getContentSource } from "@/lib/content";
import { LOCALES } from "@/lib/content/types";

const topology = () => getContentSource().getOpsTopology("en");

describe("connectionsOf", () => {
  test("lists what reaches a service first, then what it reaches, with the protocol", async () => {
    expect(connectionsOf(await topology(), "api")).toEqual([
      { direction: "from", nodeId: "tunnel", label: "API" },
      { direction: "to", nodeId: "db", label: "SQL" },
      { direction: "to", nodeId: "prometheus", label: "PromQL" },
    ]);
  });

  test("gives nothing for a service that does not exist", async () => {
    expect(connectionsOf(await topology(), "nope")).toEqual([]);
  });
});

describe("highlightFor", () => {
  test("highlights nothing when nothing is chosen", async () => {
    expect(highlightFor(await topology(), {})).toBeNull();
  });

  test("a chosen service lights itself, its neighbours and the lines that touch it", async () => {
    const lit = highlightFor(await topology(), { nodeId: "api" });
    expect([...(lit?.nodes ?? [])].sort()).toEqual(
      ["api", "db", "prometheus", "tunnel"].sort(),
    );
    expect([...(lit?.edges ?? [])].sort()).toEqual(
      ["api-db", "api-prom", "to-api"].sort(),
    );
  });

  test("a chosen type lights its services and only the lines between them", async () => {
    const lit = highlightFor(await topology(), { kind: "monitoring" });
    expect([...(lit?.nodes ?? [])].sort()).toEqual(
      ["cadvisor", "node-exporter", "prometheus"].sort(),
    );
    expect([...(lit?.edges ?? [])].sort()).toEqual(
      ["prom-cadvisor", "prom-node"].sort(),
    );
  });

  test("a chosen service wins over a chosen type", async () => {
    const lit = highlightFor(await topology(), {
      nodeId: "db",
      kind: "monitoring",
    });
    expect([...(lit?.nodes ?? [])].sort()).toEqual(["api", "db"]);
  });
});

describe("service descriptions", () => {
  test("every service says what it does, in every language", async () => {
    for (const locale of LOCALES) {
      const { nodes } = await getContentSource().getOpsTopology(locale);
      for (const node of nodes) {
        expect(node.description, `${node.id} (${locale})`).toMatch(/\S{3}/);
      }
    }
  });
});
