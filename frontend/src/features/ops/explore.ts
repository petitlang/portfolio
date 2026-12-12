import type { NodeKind, OpsTopology } from "@/lib/content/types";

export type Connection = {
  direction: "from" | "to";
  nodeId: string;
  label: string;
};

export type Focus = { nodeId?: string | null; kind?: NodeKind | null };

export type Highlight = { nodes: Set<string>; edges: Set<string> };

export function connectionsOf(
  _topology: OpsTopology,
  _nodeId: string,
): Connection[] {
  return [];
}

export function highlightFor(
  _topology: OpsTopology,
  _focus: Focus,
): Highlight | null {
  return null;
}
