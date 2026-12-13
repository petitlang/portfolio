import { describe, expect, test } from "vitest";
import { fixtureSource } from "@/lib/content/fixture-source";
import { applyStatuses } from "@/lib/ops/status";

const topology = () => fixtureSource.getOpsTopology("en");
const statusOf = (
  t: Awaited<ReturnType<typeof topology>>,
  id: string,
): string | undefined => t.nodes.find((n) => n.id === id)?.status;

describe("applyStatuses", () => {
  test("puts each reported status on its node", async () => {
    const live = applyStatuses(await topology(), {
      checkedAt: "2026-12-01T10:00:00Z",
      nodes: [
        { id: "api", status: "up" },
        { id: "agendax", status: "degraded" },
      ],
    });
    expect(statusOf(live, "api")).toBe("up");
    expect(statusOf(live, "agendax")).toBe("degraded");
    expect(statusOf(live, "db")).toBe("unknown");
  });

  test("ignores nodes the diagram does not have", async () => {
    const base = await topology();
    const live = applyStatuses(base, {
      checkedAt: "2026-12-01T10:00:00Z",
      nodes: [{ id: "not-a-node", status: "down" }],
    });
    expect(live.nodes.map((n) => n.id)).toEqual(base.nodes.map((n) => n.id));
    expect(live.nodes.every((n) => n.status === "unknown")).toBe(true);
  });

  test("without an answer every node stays unknown", async () => {
    const live = applyStatuses(await topology(), undefined);
    expect(live.nodes.every((n) => n.status === "unknown")).toBe(true);
  });

  test("keeps the edges as they are", async () => {
    const base = await topology();
    expect(applyStatuses(base, undefined).edges).toEqual(base.edges);
  });
});
