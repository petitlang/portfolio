import { describe, expect, test } from "vitest";
import { toFlowElements } from "@/features/ops/flow";
import { getContentSource } from "@/lib/content";

describe("toFlowElements", () => {
  test("turns every service into a fixed, sized diagram node carrying its status", async () => {
    const topology = await getContentSource().getOpsTopology("en");
    const { nodes } = toFlowElements(topology);

    expect(nodes).toHaveLength(topology.nodes.length);
    const api = nodes.find((node) => node.id === "api");
    expect(api).toMatchObject({
      type: "service",
      position: { x: 720, y: 200 },
      draggable: false,
      selectable: false,
      data: { label: "Spring Boot", kind: "backend", status: "unknown" },
    });
    // Explicit sizes let the diagram render in the static HTML, before JavaScript runs.
    expect(api?.width).toBeGreaterThan(0);
    expect(api?.height).toBeGreaterThan(0);
  });

  test("gives every node its connection points so lines render in the static HTML", async () => {
    const topology = await getContentSource().getOpsTopology("en");
    const { nodes } = toFlowElements(topology);

    for (const node of nodes) {
      expect(node.handles).toEqual([
        { type: "target", position: "left", x: 0, y: (node.height ?? 0) / 2 },
        {
          type: "source",
          position: "right",
          x: node.width,
          y: (node.height ?? 0) / 2,
        },
      ]);
    }
  });

  test("animates every connection and keeps its label", async () => {
    const topology = await getContentSource().getOpsTopology("fr");
    const { edges } = toFlowElements(topology);

    expect(edges).toHaveLength(topology.edges.length);
    expect(edges.every((edge) => edge.animated)).toBe(true);
    expect(edges.find((edge) => edge.id === "prom-node")).toMatchObject({
      source: "prometheus",
      target: "node-exporter",
      label: "collecte",
    });
  });
});
