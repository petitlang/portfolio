"use client";

import { WifiOff } from "lucide-react";
import { useOpsStatus } from "@/lib/ops/useOpsStatus";

/** Says plainly when the home server cannot be reached, instead of showing stale lights. */
export function OfflineBanner({ message }: { message: string }) {
  const { offline } = useOpsStatus();
  return (
    <p
      role="status"
      className={
        offline
          ? "mt-4 inline-flex items-center gap-2 rounded-md border border-led-down/40 bg-led-down/10 px-3 py-2 text-sm"
          : "sr-only"
      }
    >
      {offline ? (
        <>
          <WifiOff aria-hidden className="size-4 text-led-down" />
          {message}
        </>
      ) : null}
    </p>
  );
}
