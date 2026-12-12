import { type Edge, type Node, Position } from "@xyflow/react";
import type { NodeKind, NodeStatus, OpsTopology } from "@/lib/content/types";

export const NODE_WIDTH = 164;
export const NODE_HEIGHT = 84;

export type ServiceNodeData = {
  label: string;
  sublabel: string;
  kind: NodeKind;
  status: NodeStatus;
  publicUrl: string | null;
};

export type ServiceFlowNode = Node<ServiceNodeData, "service">;

/**
 * Topology content → React Flow elements. Only `status` changes once the API
 * reports live data; positions and sizes stay fixed so the diagram also
 * renders in the static HTML.
 */
export function toFlowElements(topology: OpsTopology): {
  nodes: ServiceFlowNode[];
  edges: Edge[];
} {
  const nodes = topology.nodes.map(
    (node): ServiceFlowNode => ({
      id: node.id,
      type: "service",
      position: node.position,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      draggable: false,
      selectable: false,
      connectable: false,
      // Where lines attach (left in, right out), so edges render before
      // JavaScript measures the nodes.
      handles: [
        { type: "target", position: Position.Left, x: 0, y: NODE_HEIGHT / 2 },
        {
          type: "source",
          position: Position.Right,
          x: NODE_WIDTH,
          y: NODE_HEIGHT / 2,
        },
      ],
      data: {
        label: node.label,
        sublabel: node.sublabel,
        kind: node.kind,
        status: node.status,
        publicUrl: node.publicUrl,
      },
    }),
  );
  const edges = topology.edges.map(
    (edge): Edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      type: "smoothstep",
      animated: true,
    }),
  );
  return { nodes, edges };
}
