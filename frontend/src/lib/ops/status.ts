import type { components } from "@/lib/api/schema";
import type { NodeStatus, OpsTopology } from "@/lib/content/types";

/**
 * Whether the site asks the API for live statuses. A build made before the API
 * is online sets NEXT_PUBLIC_LIVE_STATUS=off, so visitors see the plain
 * diagram instead of an "offline" banner.
 */
export function liveStatusEnabled(): boolean {
  return process.env.NEXT_PUBLIC_LIVE_STATUS !== "off";
}

/** What GET /api/v1/ops/status answers. */
export type OpsStatusResponse = components["schemas"]["OpsStatus"];

/** Node id → status, from the latest answer; empty without one. */
export function statusMap(
  status: OpsStatusResponse | undefined,
): Map<string, NodeStatus> {
  return new Map((status?.nodes ?? []).map((n) => [n.id, n.status]));
}

/**
 * The diagram with each node's live status. Ids the diagram does not know are
 * ignored; nodes the answer does not mention, or every node without an
 * answer, stay "unknown".
 */
export function applyStatuses(
  topology: OpsTopology,
  status: OpsStatusResponse | undefined,
): OpsTopology {
  return withStatuses(topology, statusMap(status));
}

/** The diagram with the given statuses; nodes not in the map are "unknown". */
export function withStatuses(
  topology: OpsTopology,
  live: Map<string, NodeStatus>,
): OpsTopology {
  return {
    ...topology,
    nodes: topology.nodes.map((n) => ({
      ...n,
      status: live.get(n.id) ?? "unknown",
    })),
  };
}
