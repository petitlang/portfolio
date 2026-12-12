"use client";

import {
  Background,
  Controls,
  type Edge,
  Handle,
  type NodeProps,
  type OnNodesChange,
  Position,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { NodeStatus } from "@/lib/content/types";
import type { ServiceFlowNode } from "./flow";
import { KIND_COLOR } from "./kinds";
import { LED_CLASS } from "./StatusLed";

export type DiagramNode = ServiceFlowNode & {
  data: ServiceFlowNode["data"] & { statusLabel: string; dimmed: boolean };
};

export type DiagramLabels = {
  status: Record<NodeStatus, string>;
  diagram: string;
  keyboard: string;
  zoomIn: string;
  zoomOut: string;
  fitView: string;
  controls: string;
};

/** Fit padding, shared with "Reset layout" so the view comes back exactly. */
export const FIT_PADDING = 0.04;

/**
 * Size the static HTML is drawn at, before the browser measures the canvas:
 * a little narrower than the desktop canvas next to the details panel, so
 * the whole diagram fits there without scripts.
 */
export const DIAGRAM_WIDTH = 960;
export const DIAGRAM_HEIGHT = 448;

function ServiceNode({ data, selected }: NodeProps<DiagramNode>) {
  const color = KIND_COLOR[data.kind];
  return (
    <div
      data-testid="service-node"
      data-dimmed={data.dimmed ? "true" : "false"}
      className={`flex h-full w-full flex-col justify-center rounded-lg border-[1.5px] px-3 py-2 font-mono text-silk transition-[opacity,box-shadow,filter] duration-200 ${
        data.dimmed ? "opacity-25 saturate-50" : ""
      } ${selected ? "ring-2 ring-accent ring-offset-2 ring-offset-board" : ""}`}
      style={{
        borderColor: color,
        backgroundColor: `${color}1f`,
        boxShadow: selected ? `0 0 22px -4px ${color}` : undefined,
      }}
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
 * Archify-style service map. Services can be clicked (details), hovered
 * (their lines light up) and, with a mouse, dragged; the background pans and
 * the buttons zoom. Page scrolling is never captured, and on touch screens
 * one finger still scrolls the page.
 */
export function TopologyDiagram({
  nodes,
  edges,
  labels,
  precisePointer,
  onNodesChange,
  onHover,
}: {
  nodes: DiagramNode[];
  edges: Edge[];
  labels: DiagramLabels;
  precisePointer: boolean;
  onNodesChange: OnNodesChange<DiagramNode>;
  onHover: (nodeId: string | null) => void;
}) {
  return (
    <section
      data-testid="ops-diagram"
      className="ops-canvas h-36 w-full sm:h-80 lg:h-[28rem]"
      aria-label={labels.diagram}
    >
      <ReactFlow<DiagramNode>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeMouseEnter={(_, node) => onHover(node.id)}
        onNodeMouseLeave={() => onHover(null)}
        width={DIAGRAM_WIDTH}
        height={DIAGRAM_HEIGHT}
        fitView
        fitViewOptions={{ padding: FIT_PADDING }}
        minZoom={0.1}
        maxZoom={2}
        forceColorMode="dark"
        nodesDraggable={precisePointer}
        nodesConnectable={false}
        nodesFocusable
        edgesFocusable={false}
        elementsSelectable
        selectNodesOnDrag
        // Start dragging on press, so a service stays under the pointer
        // instead of lagging by the distance it took to start the drag.
        nodeDragThreshold={0}
        deleteKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode={null}
        panOnDrag={precisePointer}
        panOnScroll={false}
        zoomOnScroll={false}
        zoomOnPinch={precisePointer}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        ariaLabelConfig={{
          "node.a11yDescription.default": labels.keyboard,
          "node.a11yDescription.keyboardDisabled": labels.keyboard,
          "controls.ariaLabel": labels.controls,
          "controls.zoomIn.ariaLabel": labels.zoomIn,
          "controls.zoomOut.ariaLabel": labels.zoomOut,
          "controls.fitView.ariaLabel": labels.fitView,
        }}
        defaultEdgeOptions={{
          selectable: false,
          focusable: false,
          labelStyle: {
            fontSize: 11,
            fontFamily: "var(--font-jetbrains), ui-monospace, monospace",
          },
          labelBgStyle: { stroke: "#1d252f" },
          labelBgPadding: [6, 3],
          labelBgBorderRadius: 8,
        }}
      >
        <Background color="#1b2632" gap={18} size={1.2} />
        {precisePointer ? (
          <Controls
            showInteractive={false}
            fitViewOptions={{ padding: FIT_PADDING, duration: 300 }}
            position="bottom-left"
          />
        ) : null}
      </ReactFlow>
    </section>
  );
}
