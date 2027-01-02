"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * A text to take away: one click on it selects all of it, and the button next
 * to it copies it. Where the browser refuses the clipboard, the button selects
 * the text, ready for Ctrl+C.
 */
export function CopyableText({
  text,
  copyLabel,
  copiedLabel,
}: {
  text: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const value = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      if (value.current) getSelection()?.selectAllChildren(value.current);
    }
  }

  return (
    <>
      <span ref={value} className="select-all whitespace-nowrap tabular-nums">
        {text}
      </span>
      <span className="relative inline-flex">
        <button
          type="button"
          aria-label={copyLabel}
          title={copyLabel}
          onClick={copy}
          className="cursor-pointer rounded p-1.5 text-muted transition-colors hover:bg-raised hover:text-accent-ink"
        >
          <Copy aria-hidden className="size-4" />
        </button>
        {/* Over the button, so that it never covers the line above. */}
        <span
          role="status"
          className="pointer-events-none absolute inset-y-0 left-0 inline-flex items-center gap-1 bg-paper text-sm whitespace-nowrap text-led-up not-empty:pl-1.5"
        >
          {copied ? (
            <>
              <Check aria-hidden className="size-4" />
              <span className="max-[359px]:sr-only">{copiedLabel}</span>
            </>
          ) : null}
        </span>
      </span>
    </>
  );
}
