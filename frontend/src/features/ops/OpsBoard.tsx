"use client";

import {
  type Edge,
  ReactFlowProvider,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import { RotateCcw } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { NodeKind, OpsTopology } from "@/lib/content/types";
import { withStatuses } from "@/lib/ops/status";
import { useOpsStatus } from "@/lib/ops/useOpsStatus";
import { connectionsOf, highlightFor } from "./explore";
import { toFlowElements } from "./flow";
import { KIND_COLOR, KINDS } from "./kinds";
import { type DetailsLabels, ServiceDetails } from "./ServiceDetails";
import {
  DIAGRAM_HEIGHT,
  DIAGRAM_WIDTH,
  type DiagramLabels,
  type DiagramNode,
  FIT_PADDING,
  TopologyDiagram,
} from "./TopologyDiagram";

export type BoardLabels = DiagramLabels & {
  details: DetailsLabels;
  filter: string;
  all: string;
  reset: string;
  hintMouse: string;
  hintTouch: string;
};

const PRECISE = "(pointer: fine)";

/** True with a mouse or trackpad; false on touch screens and before hydration. */
function usePrecisePointer() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(PRECISE);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(PRECISE).matches,
    () => false,
  );
}

type BoardProps = {
  topology: OpsTopology;
  labels: BoardLabels;
  /** Services whose public link leads to a demo behind a sign-in. */
  onRequest?: string[];
  children?: ReactNode;
};

function diagramElements(topology: OpsTopology, labels: BoardLabels) {
  const { nodes, edges } = toFlowElements(topology);
  return {
    edges,
    nodes: nodes.map(
      (node): DiagramNode => ({
        ...node,
        data: {
          ...node.data,
          statusLabel: labels.status[node.data.status],
          dimmed: false,
        },
      }),
    ),
  };
}

function Board({
  topology: staticTopology,
  labels,
  onRequest = [],
  children,
  initial,
}: BoardProps & { initial: ReturnType<typeof diagramElements> }) {
  const base = initial;
  const { statuses } = useOpsStatus();
  const topology = withStatuses(staticTopology, statuses);
  const [nodes, setNodes, onNodesChange] = useNodesState<DiagramNode>(
    initial.nodes,
  );
  const [kind, setKind] = useState<NodeKind | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const precisePointer = usePrecisePointer();
  const { fitView } = useReactFlow();
  const detailsRef = useRef<HTMLDivElement>(null);

  const selectedId = nodes.find((node) => node.selected)?.id ?? null;
  const selected = topology.nodes.find((n) => n.id === selectedId) ?? null;
  const names = useMemo(
    () => Object.fromEntries(topology.nodes.map((n) => [n.id, n.label])),
    [topology],
  );

  const select = useCallback(
    (nodeId: string | null) =>
      setNodes((current) =>
        current.map((node) => ({ ...node, selected: node.id === nodeId })),
      ),
    [setNodes],
  );

  // Escape closes the details, wherever the focus is.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") select(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [select]);

  // On a phone the details sit under the diagram: bring them into view.
  useEffect(() => {
    if (selectedId && !precisePointer) {
      detailsRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedId, precisePointer]);

  const lit = highlightFor(topology, { nodeId: selectedId, kind });
  const hoverLit = hovered ? highlightFor(topology, { nodeId: hovered }) : null;

  const shownNodes = nodes.map((node) => {
    const dimmed = lit ? !lit.nodes.has(node.id) : false;
    const status = statuses.get(node.id) ?? "unknown";
    return node.data.dimmed === dimmed && node.data.status === status
      ? node
      : {
          ...node,
          data: {
            ...node.data,
            dimmed,
            status,
            statusLabel: labels.status[status],
          },
        };
  });
  const shownEdges = base.edges.map((edge): Edge => {
    const dimmed = lit ? !lit.edges.has(edge.id) : false;
    const glowing =
      (lit?.edges.has(edge.id) ?? false) ||
      (hoverLit?.edges.has(edge.id) ?? false);
    return {
      ...edge,
      animated: !dimmed,
      zIndex: glowing ? 1 : 0,
      className: dimmed ? "ops-edge-dim" : glowing ? "ops-edge-lit" : undefined,
    };
  });

  const chooseKind = (next: NodeKind | null) => {
    select(null);
    setKind(next);
  };

  const resetLayout = () => {
    setNodes((current) =>
      current.map((node) => ({
        ...node,
        position:
          base.nodes.find((b) => b.id === node.id)?.position ?? node.position,
      })),
    );
    fitView({ padding: FIT_PADDING });
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset className="m-0 flex min-w-0 flex-wrap items-center gap-1.5 border-0 p-0">
          <legend className="float-left mr-1 text-sm font-semibold">
            {labels.filter}
          </legend>
          <button
            type="button"
            aria-pressed={kind === null}
            onClick={() => chooseKind(null)}
            className="chip cursor-pointer transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent/15 aria-pressed:text-accent-ink"
          >
            {labels.all}
          </button>
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => chooseKind(kind === k ? null : k)}
              className="chip cursor-pointer gap-2 transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent/15 aria-pressed:text-accent-ink"
            >
              <span
                aria-hidden
                className="h-2.5 w-3.5 rounded-sm border-[1.5px]"
                style={{
                  borderColor: KIND_COLOR[k],
                  backgroundColor: `${KIND_COLOR[k]}33`,
                }}
              />
              {labels.details.kinds[k]}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          onClick={resetLayout}
          className="inline-flex items-center gap-2 rounded-md border border-rule px-3 py-1.5 text-sm transition-colors hover:border-accent hover:text-accent-ink pointer-coarse:hidden"
        >
          <RotateCcw aria-hidden className="size-4" />
          {labels.reset}
        </button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <TopologyDiagram
          nodes={shownNodes}
          edges={shownEdges}
          labels={labels}
          precisePointer={precisePointer}
          onNodesChange={onNodesChange}
          onHover={setHovered}
        />
        <div ref={detailsRef}>
          <ServiceDetails
            service={selected}
            onRequest={selected ? onRequest.includes(selected.id) : false}
            connections={selected ? connectionsOf(topology, selected.id) : []}
            names={names}
            labels={labels.details}
            onSelect={select}
            onClose={() => select(null)}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-muted">
        <span className="pointer-coarse:hidden">{labels.hintMouse}</span>
        <span className="pointer-fine:hidden">{labels.hintTouch}</span>
      </p>
      {children}
    </>
  );
}

/**
 * The explorable ops board: type filter, diagram, details and legend. The
 * provider gets the elements and a size up front so the diagram is already
 * drawn in the static HTML, before any script runs.
 */
export function OpsBoard(props: BoardProps) {
  const initial = useMemo(
    () => diagramElements(props.topology, props.labels),
    [props.topology, props.labels],
  );
  return (
    <ReactFlowProvider
      initialNodes={initial.nodes}
      initialEdges={initial.edges}
      initialWidth={DIAGRAM_WIDTH}
      initialHeight={DIAGRAM_HEIGHT}
      initialMinZoom={0.1}
      initialFitViewOptions={{ padding: FIT_PADDING }}
      fitView
    >
      <Board {...props} initial={initial} />
    </ReactFlowProvider>
  );
}
