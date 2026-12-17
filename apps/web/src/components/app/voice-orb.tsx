import { HelpCircle, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

type Phase = "idle" | "listening" | "thinking" | "speaking" | "confirming";

const COPY: Record<Phase, { title: string; hint: string }> = {
  idle: { title: "Pronto", hint: "Toque no microfone para conversar." },
  listening: { title: "Pode falar", hint: "Estou ouvindo. Fale com calma, no seu tempo." },
  thinking: { title: "Pensando", hint: "Um instante, já vejo isso." },
  speaking: { title: "Falando", hint: "Quer interromper? É só falar por cima." },
  confirming: { title: "Sim ou não?", hint: "Diga sim ou não, ou toque num dos botões." },
};

const BAR_DELAYS = [0, 120, 240, 60, 180, 300, 90];
const BAR_SHAPE = [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.45];

/** Indicador do modo de voz: o corpo muda com a fase (cor, ícone, movimento e texto; nunca só a cor). */
export function VoiceOrb({ phase, level }: { phase: Phase; level: number }) {
  const copy = COPY[phase];
  const tone =
    phase === "listening"
      ? "bg-highlight text-on-highlight"
      : phase === "speaking"
        ? "bg-leaf-soft text-foreground"
        : phase === "confirming"
          ? "bg-highlight-soft text-foreground"
          : "bg-card text-foreground";
  return (
    <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-card px-3 py-2 shadow-[3px_3px_0_0_var(--ink-shadow)]">
      <div className="relative grid size-11 shrink-0 place-items-center" aria-hidden>
        {(phase === "listening" || phase === "speaking") && (
          <span
            className="absolute inset-0 rounded-full border-2 border-ink"
            style={{ animation: "voice-ring 1600ms ease-out infinite" }}
          />
        )}
        <div className={cn("relative grid size-11 place-items-center rounded-full border-2 border-ink shadow-[2px_2px_0_0_var(--ink-shadow)]", tone)}>
          {phase === "confirming" ? (
            <HelpCircle className="size-6" />
          ) : phase === "thinking" ? (
            <div className="flex gap-1">
              {[0, 160, 320].map((d) => (
                <span key={d} className="size-1.5 rounded-full bg-ink" style={{ animation: "voice-dot 1100ms ease-in-out infinite", animationDelay: `${d}ms` }} />
              ))}
            </div>
          ) : phase === "idle" ? (
            <Mic className="size-6" />
          ) : (
            <div className="flex h-6 items-center gap-[2px]">
              {BAR_SHAPE.map((shape, i) => (
                <span
                  key={i}
                  className="h-6 w-[3px] origin-center rounded-full bg-ink"
                  style={
                    phase === "listening"
                      ? { transform: `scaleY(${0.2 + Math.min(1, level) * 0.8 * shape})`, transition: "transform 90ms linear" }
                      : { animation: "voice-bar 900ms ease-in-out infinite", animationDelay: `${BAR_DELAYS[i]}ms` }
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="min-w-0">
        <p role="status" aria-live="polite" className="font-display text-base font-extrabold leading-tight">
          {copy.title}
        </p>
        <p className="text-xs text-muted-foreground">{copy.hint}</p>
      </div>
    </div>
  );
}
