"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Visual timer (C02/C04): a disc that "empties" — the child sees how much
 * is left without having to read numbers. It never ends the task by itself (WCAG 2.2.1, R8):
 * it can pause and earn more time.
 */
export function VisualTimer({
  minutes,
  size = 220,
  autoStart = false,
  controls = true,
  className,
  onFinish,
}: {
  minutes: number;
  size?: number;
  autoStart?: boolean;
  /** false = only shows the expected time (before starting the task). */
  controls?: boolean;
  className?: string;
  onFinish?: () => void;
}) {
  const [total, setTotal] = useState(minutes * 60);
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(autoStart);
  const finished = useRef(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (left === 0 && !finished.current) {
      finished.current = true;
      setRunning(false);
      onFinish?.();
    }
  }, [left, onFinish]);

  const fraction = total ? left / total : 0;
  const r = 42;
  const c = 2 * Math.PI * r;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  const label = left === 0 ? "O tempo acabou — sem pressa, termine com calma" : `Faltam ${mm} minutos e ${left % 60} segundos`;

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div role="timer" aria-label={label} className="relative rounded-full border-2 border-ink bg-card p-1.5 shadow-[4px_4px_0_0_var(--ink-shadow)]" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={r} fill="none" className="stroke-muted" strokeWidth="10" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            className={cn("transition-[stroke-dashoffset] duration-1000 ease-linear", fraction > 0.25 ? "stroke-leaf" : "stroke-orange")}
            strokeDasharray={c}
            strokeDashoffset={c * (1 - fraction)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono font-bold tabular-nums leading-none" style={{ fontSize: Math.round(size * 0.16) }} aria-hidden>
            {mm}:{ss}
          </span>
          <span className="text-sm text-muted-foreground" aria-hidden>
            {!controls ? "previsto" : left === 0 ? "tempo acabou" : running ? "faltam" : "pausado"}
          </span>
        </div>
      </div>
      {controls && <div className="flex gap-2">
        <Button size="lg" variant={running ? "outline" : "default"} onClick={() => setRunning((r) => !r)} aria-label={running ? "Pausar o tempo" : "Começar o tempo"}>
          {running ? <Pause /> : <Play />}
          {running ? "Pausar" : left === total ? "Começar" : "Continuar"}
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={() => {
            setTotal((t) => t + 120);
            setLeft((l) => l + 120);
            finished.current = false;
          }}
          aria-label="Ganhar mais 2 minutos"
        >
          <Plus /> 2 min
        </Button>
        <Button
          size="icon-lg"
          variant="ghost"
          onClick={() => {
            setTotal(minutes * 60);
            setLeft(minutes * 60);
            setRunning(false);
            finished.current = false;
          }}
          aria-label="Recomeçar o tempo"
        >
          <RotateCcw />
        </Button>
      </div>}
    </div>
  );
}
