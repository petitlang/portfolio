import type { NodeKind } from "@/lib/content/types";

/** Border colour of each kind of service in the diagram and legend. */
export const KIND_COLOR: Record<NodeKind, string> = {
  edge: "#6cb6ff",
  backend: "#34d399",
  database: "#a78bfa",
  monitoring: "#e879f9",
  demo: "#2dd4bf",
  external: "#8a949c",
};

export const KINDS = Object.keys(KIND_COLOR) as NodeKind[];
