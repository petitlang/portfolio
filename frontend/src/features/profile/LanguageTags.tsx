"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { LanguageDetails } from "@/lib/content/language-details";

interface SpokenLanguage {
  name: string;
  level: string;
  details: LanguageDetails | null;
}

/**
 * The languages spoken, as small tags. Pointing at one shows its details for
 * as long as the mouse stays; a click, a tap or Enter keeps them open until
 * the next one, Escape, or a click elsewhere.
 */
export function LanguageTags({ languages }: { languages: SpokenLanguage[] }) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<{ name: string; kept: boolean } | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!list.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <ul
      ref={list}
      data-testid="spoken-languages"
      className="relative flex flex-wrap gap-2"
    >
      {languages.map(({ name, level, details }, index) => {
        const label = (
          <>
            <span className="font-semibold">{name}</span>{" "}
            <span className="text-ink/75 tabular-nums">{level}</span>
          </>
        );
        if (!details) {
          return (
            <li key={name} className="chip bg-raised text-[0.8rem]">
              {label}
            </li>
          );
        }
        const isOpen = open?.name === name;
        const panelId = `${id}-${index}`;
        return (
          <li
            key={name}
            className="lg:relative"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse" && !isOpen)
                setOpen({ name, kept: false });
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse" && isOpen && !open.kept)
                setOpen(null);
            }}
            onBlur={(event) => {
              const next = event.relatedTarget;
              if (next && !event.currentTarget.contains(next)) setOpen(null);
            }}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() =>
                setOpen(isOpen && open.kept ? null : { name, kept: true })
              }
              className="chip cursor-pointer bg-raised text-[0.8rem] transition-colors hover:border-accent aria-expanded:border-accent"
            >
              {label}
              <ChevronDown
                aria-hidden
                className={`size-3 text-muted transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {/* The padding keeps the mouse inside on its way to the panel. */}
            <div
              id={panelId}
              hidden={!isOpen}
              data-testid="language-details"
              className="absolute top-full left-0 z-20 w-full max-w-72 pt-2 lg:w-72"
            >
              <div className="rounded-lg border border-accent/60 bg-raised p-4 shadow-[0_12px_32px_rgb(0_0_0/0.6)]">
                <p className="font-semibold">{details.title}</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-[0.85rem]">
                  {details.facts.map((fact) => (
                    <div key={fact.label} className="contents">
                      <dt className="text-muted">{fact.label}</dt>
                      <dd className="text-right tabular-nums">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
