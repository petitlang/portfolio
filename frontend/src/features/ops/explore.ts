import type { NodeKind, OpsTopology } from "@/lib/content/types";

export type Connection = {
  direction: "from" | "to";
  nodeId: string;
  label: string;
};

export type Focus = { nodeId?: string | null; kind?: NodeKind | null };

export type Highlight = { nodes: Set<string>; edges: Set<string> };

/** Who reaches the service (in topology order), then whom it reaches. */
export function connectionsOf(
  topology: OpsTopology,
  nodeId: string,
): Connection[] {
  const incoming = topology.edges
    .filter((edge) => edge.target === nodeId)
    .map(
      (edge): Connection => ({
        direction: "from",
        nodeId: edge.source,
        label: edge.label,
      }),
    );
  const outgoing = topology.edges
    .filter((edge) => edge.source === nodeId)
    .map(
      (edge): Connection => ({
        direction: "to",
        nodeId: edge.target,
        label: edge.label,
      }),
    );
  return [...incoming, ...outgoing];
}

/**
 * What stays lit: a chosen service with its neighbours and the lines that
 * touch it, otherwise one type of service and the lines between those.
 * Null means nothing is chosen, so everything shows normally.
 */
export function highlightFor(
  topology: OpsTopology,
  focus: Focus,
): Highlight | null {
  if (focus.nodeId) {
    const id = focus.nodeId;
    const edges = topology.edges.filter(
      (edge) => edge.source === id || edge.target === id,
    );
    return {
      nodes: new Set([id, ...edges.flatMap((e) => [e.source, e.target])]),
      edges: new Set(edges.map((edge) => edge.id)),
    };
  }
  if (focus.kind) {
    const nodes = new Set(
      topology.nodes.filter((n) => n.kind === focus.kind).map((n) => n.id),
    );
    const edges = topology.edges.filter(
      (edge) => nodes.has(edge.source) && nodes.has(edge.target),
    );
    return { nodes, edges: new Set(edges.map((edge) => edge.id)) };
  }
  return null;
}
