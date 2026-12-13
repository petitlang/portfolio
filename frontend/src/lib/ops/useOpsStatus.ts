"use client";

import { useQuery } from "@tanstack/react-query";
import type { NodeStatus } from "@/lib/content/types";
import { liveStatusEnabled, type OpsStatusResponse, statusMap } from "./status";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.petitlang.fyi";

async function fetchStatus(): Promise<OpsStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/ops/status`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

/**
 * The live status of every service, asked again every 10 seconds. While the
 * home server cannot be reached, `offline` is true and every light is unknown:
 * an old answer is not shown as if it were current. A build with live status
 * off never asks: every light stays unknown and there is no banner.
 */
export function useOpsStatus(): {
  statuses: Map<string, NodeStatus>;
  offline: boolean;
} {
  const query = useQuery({
    queryKey: ["ops-status"],
    queryFn: fetchStatus,
    enabled: liveStatusEnabled(),
    refetchInterval: 10_000,
    retry: 1,
  });
  const offline = query.isError;
  return { statuses: statusMap(offline ? undefined : query.data), offline };
}
