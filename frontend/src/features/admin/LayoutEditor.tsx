"use client";

import { type Edge, ReactFlowProvider, useNodesState } from "@xyflow/react";
import { useEffect, useState } from "react";
import { toFlowElements } from "@/features/ops/flow";
import {
  type DiagramLabels,
  type DiagramNode,
  TopologyDiagram,
} from "@/features/ops/TopologyDiagram";
import type { components } from "@/lib/api/schema";
import type { OpsTopology } from "@/lib/content/types";
import { adminJson } from "./adminClient";

type AdminNode = components["schemas"]["AdminNode"];
type AdminEdge = components["schemas"]["AdminEdge"];

const LABELS: DiagramLabels = {
  status: {
    unknown: "",
    up: "",
    degraded: "",
    down: "",
    "not-deployed": "",
  },
  diagram: "Service diagram",
  keyboard: "Use the arrow keys to move a selected service",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fitView: "Fit view",
  controls: "Diagram controls",
};

/** The public diagram, draggable: saving stores every service's position. */
function Editor() {
  const [nodes, setNodes, onNodesChange] = useNodesState<DiagramNode>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      adminJson<AdminNode[]>("/api/v1/admin/ops/nodes"),
      adminJson<AdminEdge[]>("/api/v1/admin/ops/edges"),
    ]).then(
      ([adminNodes, adminEdges]) => {
        const topology: OpsTopology = {
          nodes: adminNodes.map((n) => ({
            id: n.id,
            label: n.label.en,
            sublabel: n.sublabel.en,
            description: n.description.en,
            kind: n.kind,
            publicUrl: n.publicUrl,
            position: n.position,
            status: "unknown",
          })),
          edges: adminEdges.map((e) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            label: e.label.en,
          })),
        };
        const elements = toFlowElements(topology);
        setNodes(
          elements.nodes.map((n) => ({
            ...n,
            data: { ...n.data, statusLabel: "", dimmed: false },
          })),
        );
        setEdges(elements.edges);
      },
      (e: Error) => setMessage(e.message),
    );
  }, [setNodes]);

  const save = async () => {
    try {
      await adminJson("/api/v1/admin/ops/layout", {
        method: "PUT",
        body: JSON.stringify({
          positions: nodes.map((n) => ({
            id: n.id,
            x: n.position.x,
            y: n.position.y,
          })),
        }),
      });
      setMessage("Layout saved.");
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <div className="space-y-3">
      <TopologyDiagram
        nodes={nodes}
        edges={edges}
        labels={LABELS}
        precisePointer
        onNodesChange={onNodesChange}
        onHover={() => {}}
      />
      <button
        type="button"
        onClick={save}
        className="rounded-md bg-accent px-4 py-1.5 text-sm font-semibold text-paper"
      >
        Save layout
      </button>
      {message && (
        <p role="status" className="text-sm text-muted">
          {message}
        </p>
      )}
    </div>
  );
}

export function LayoutEditor() {
  return (
    <ReactFlowProvider>
      <Editor />
    </ReactFlowProvider>
  );
}
