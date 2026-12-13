"use client";

import type { NodeStatus } from "@/lib/content/types";
import { useOpsStatus } from "@/lib/ops/useOpsStatus";
import { StatusLed } from "./StatusLed";

/** A status light that follows the live status of one ops node. */
export function LiveStatusLed({
  nodeId,
  labels,
}: {
  nodeId: string | null;
  labels: Record<NodeStatus, string>;
}) {
  const { statuses } = useOpsStatus();
  const status = (nodeId && statuses.get(nodeId)) || "unknown";
  return <StatusLed status={status} label={labels[status]} />;
}
