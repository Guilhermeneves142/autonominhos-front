"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Option<T extends string | number> {
  value: T;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
}

/**
 * Grupo de escolha com alvos grandes (T10). Semântica de radiogroup,
 * navegável por teclado (setas), estado visível além da cor (borda + ícone de check).
 */
export function OptionCards<T extends string | number>({
  label,
  options,
  value,
  onChange,
  columns = 2,
  size = "md",
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  columns?: 2 | 3 | 4;
  size?: "md" | "lg";
}) {
  const move = (dir: 1 | -1) => {
    const i = options.findIndex((o) => o.value === value);
    const next = options[(i + dir + options.length) % options.length];
    onChange(next.value);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "grid gap-2",
        columns === 2 && "grid-cols-2",
        columns === 3 && "grid-cols-3",
        columns === 4 && "grid-cols-2 sm:grid-cols-4",
      )}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(1); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      }}
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative flex min-h-12 flex-col items-start gap-0.5 rounded-xl border-2 px-3 py-2 text-left transition-all outline-none focus-visible:ring-4 focus-visible:ring-ring/40 [&_svg]:size-4.5",
              size === "lg" && "min-h-20 items-center justify-center text-center",
              selected ? "border-ink bg-highlight-soft shadow-[3px_3px_0_0_var(--ink-shadow)]" : "border-ink/25 bg-card hover:border-ink/60",
            )}
          >
            <span className="flex items-center gap-2 font-bold">
              {o.icon}
              {o.label}
            </span>
            {o.hint && <span className="text-xs text-muted-foreground">{o.hint}</span>}
            {selected && (
              <span aria-hidden className="absolute top-1.5 right-1.5 inline-flex size-5 items-center justify-center rounded-full border-2 border-ink bg-highlight"><Check className="size-3!" strokeWidth={3.5} /></span>
            )}
          </button>
        );
      })}
    </div>
  );
}
