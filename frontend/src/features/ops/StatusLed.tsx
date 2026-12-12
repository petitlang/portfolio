import type { NodeStatus } from "@/lib/content/types";

export const LED_CLASS: Record<NodeStatus, string> = {
  up: "bg-led-up shadow-[0_0_6px_var(--color-led-up)]",
  degraded: "bg-led-degraded shadow-[0_0_6px_var(--color-led-degraded)]",
  down: "bg-led-down shadow-[0_0_6px_var(--color-led-down)]",
  unknown: "bg-led-unknown",
  "not-deployed": "bg-transparent ring-1 ring-led-unknown",
};

/** A status light plus its text, so colour is never the only signal. */
export function StatusLed({
  status,
  label,
}: {
  status: NodeStatus;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span
        aria-hidden
        className={`size-2.5 shrink-0 rounded-full ${LED_CLASS[status]}`}
      />
      {label}
    </span>
  );
}
