"use client";

import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  MousePointerClick,
  X,
} from "lucide-react";
import { AccessLock } from "@/features/projects/DemoAccess";
import type { NodeKind, NodeStatus, ServiceNode } from "@/lib/content/types";
import type { Connection } from "./explore";
import { KIND_COLOR } from "./kinds";
import { StatusLed } from "./StatusLed";

export type DetailsLabels = {
  label: string;
  empty: string;
  connections: string;
  from: string;
  to: string;
  /** "Open {name}" with the placeholder kept for the client to fill. */
  open: string;
  /** Tooltip of a link to a demo behind a sign-in. */
  onRequest: string;
  close: string;
  kinds: Record<NodeKind, string>;
  status: Record<NodeStatus, string>;
};

/** What a chosen service does and what it talks to; empty until one is chosen. */
export function ServiceDetails({
  service,
  onRequest,
  connections,
  names,
  labels,
  onSelect,
  onClose,
}: {
  service: ServiceNode | null;
  /** The service's public link leads to a demo behind a sign-in. */
  onRequest: boolean;
  connections: Connection[];
  names: Record<string, string>;
  labels: DetailsLabels;
  onSelect: (nodeId: string) => void;
  onClose: () => void;
}) {
  return (
    <aside
      data-testid="service-details"
      aria-label={labels.label}
      aria-live="polite"
      className="module flex min-h-40 flex-col p-4 lg:h-[28rem] lg:overflow-y-auto"
    >
      {service ? (
        <div key={service.id} className="motion-safe:animate-fade-in">
          <div className="flex items-start justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-xs text-muted">
              <span
                aria-hidden
                className="h-2.5 w-3.5 rounded-sm border-[1.5px]"
                style={{
                  borderColor: KIND_COLOR[service.kind],
                  backgroundColor: `${KIND_COLOR[service.kind]}33`,
                }}
              />
              <span data-testid="details-kind">
                {labels.kinds[service.kind]}
              </span>
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label={labels.close}
              title={labels.close}
              className="-m-1 rounded-md p-1 text-muted transition-colors hover:bg-raised hover:text-ink"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
          <h2 className="mt-2 text-xl font-bold [font-stretch:115%]">
            {service.label}
          </h2>
          <p className="mt-0.5 font-mono text-xs text-muted">
            {service.sublabel}
          </p>
          <p className="mt-3">
            <StatusLed
              status={service.status}
              label={labels.status[service.status]}
            />
          </p>
          <p className="mt-3 text-[0.95rem] leading-relaxed">
            {service.description}
          </p>

          <h3 className="mt-5 text-sm font-semibold">{labels.connections}</h3>
          <ul className="mt-2 space-y-1.5">
            {connections.map((c) => (
              <li
                key={`${c.direction}-${c.nodeId}`}
                data-testid="connection"
                className="flex items-center gap-2 text-sm"
              >
                {c.direction === "from" ? (
                  <ArrowLeft aria-hidden className="size-3.5 text-accent" />
                ) : (
                  <ArrowRight aria-hidden className="size-3.5 text-accent" />
                )}
                <span
                  data-testid="direction"
                  className="w-12 shrink-0 font-mono text-xs text-muted"
                >
                  {c.direction === "from" ? labels.from : labels.to}
                </span>
                <button
                  type="button"
                  onClick={() => onSelect(c.nodeId)}
                  className="min-w-0 truncate rounded text-left font-medium text-accent-ink underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
                >
                  {names[c.nodeId] ?? c.nodeId}
                </button>
                <span
                  data-testid="protocol"
                  className="chip ml-auto shrink-0 font-mono"
                >
                  {c.label}
                </span>
              </li>
            ))}
          </ul>

          {service.publicUrl ? (
            <a
              href={service.publicUrl}
              title={onRequest ? labels.onRequest : undefined}
              className="mt-5 inline-flex items-center gap-2 rounded-md border border-accent/60 px-3 py-2 text-sm font-semibold text-accent-ink no-underline transition-colors hover:bg-accent hover:text-paper"
            >
              <ExternalLink aria-hidden className="size-4" />
              {labels.open.replace("{name}", service.label)}
              {onRequest ? <AccessLock /> : null}
            </a>
          ) : null}
        </div>
      ) : (
        <div className="m-auto flex max-w-56 flex-col items-center gap-3 py-6 text-center text-sm text-muted">
          <MousePointerClick
            aria-hidden
            className="size-6 text-accent motion-safe:animate-led"
          />
          <p>{labels.empty}</p>
        </div>
      )}
    </aside>
  );
}
