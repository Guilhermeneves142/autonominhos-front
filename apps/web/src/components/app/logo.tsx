import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

/** Marca do protótipo: broto (autonomia que cresce) num azulejo amarelo. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink", className)}>
      <span aria-hidden className="inline-flex size-9 items-center justify-center rounded-xl border-2 border-ink bg-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]">
        <Sprout className="size-5" strokeWidth={2.5} />
      </span>
      {!compact && "Autonominhos"}
    </span>
  );
}
