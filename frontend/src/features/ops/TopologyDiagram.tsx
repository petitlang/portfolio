"use client";

import {
  Background,
  Handle,
  type NodeProps,
  Position,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { NodeStatus, OpsTopology } from "@/lib/content/types";
import { type ServiceFlowNode, toFlowElements } from "./flow";
import { KIND_COLOR } from "./kinds";
import { LED_CLASS } from "./StatusLed";

type Labels = { status: Record<NodeStatus, string>; diagram: string };

function ServiceNode({
  data,
}: NodeProps<ServiceFlowNode & { data: { statusLabel: string } }>) {
  const color = KIND_COLOR[data.kind];
  return (
    <div
      data-testid="service-node"
      className="flex h-full w-full flex-col justify-center rounded-lg border-[1.5px] px-3 py-2 font-mono text-silk"
      style={{ borderColor: color, backgroundColor: `${color}1f` }}
    >
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={false}
        className="!opacity-0"
      />
      <p
        data-testid="service-name"
        className="truncate text-[13px] leading-tight font-semibold"
      >
        {data.label}
      </p>
      <p
        data-testid="service-sublabel"
        className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-silk/70"
      >
        {data.sublabel}
      </p>
      <p className="mt-1.5 flex items-center gap-1.5 text-[10.5px] leading-none text-silk/70">
        <span
          aria-hidden
          className={`size-2 shrink-0 rounded-full ${LED_CLASS[data.status]}`}
        />
        <span data-testid="service-status">{data.statusLabel}</span>
      </p>
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={false}
        className="!opacity-0"
      />
    </div>
  );
}

const nodeTypes = { service: ServiceNode };

/**
 * Archify-style service map. Fixed layout (no dragging or zooming) so it reads
 * like a diagram; it scales down to fit narrow screens.
 */
export function TopologyDiagram({
  topology,
  labels,
}: {
  topology: OpsTopology;
  labels: Labels;
}) {
  const { nodes, edges } = toFlowElements(topology);
  const labelled = nodes.map((node) => ({
    ...node,
    data: { ...node.data, statusLabel: labels.status[node.data.status] },
  }));

  return (
    <div
      className="ops-canvas h-36 w-full sm:h-80 lg:h-[30rem]"
      aria-label={labels.diagram}
      role="img"
    >
      <ReactFlow
        nodes={labelled}
        edges={edges}
        nodeTypes={nodeTypes}
        width={1100}
        height={480}
        fitView
        fitViewOptions={{ padding: 0.04 }}
        minZoom={0.1}
        forceColorMode="dark"
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        panOnDrag={false}
        panOnScroll={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        defaultEdgeOptions={{
          style: { stroke: "#7fa595", strokeWidth: 1.5 },
          labelStyle: {
            fill: "#e8efe9",
            fontSize: 11,
            fontFamily: "ui-monospace, monospace",
          },
          labelBgStyle: { fill: "#0f1a17", stroke: "#2c4a40" },
          labelBgPadding: [6, 3],
          labelBgBorderRadius: 8,
        }}
      >
        <Background color="#2c4a40" gap={18} size={1.2} />
      </ReactFlow>
    </div>
  );
}
