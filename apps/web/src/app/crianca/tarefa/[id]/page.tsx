"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Camera, Check, Focus, Hand, HandHeart, MessageCircle, Play, Send, Star, X } from "lucide-react";
import { encouragement, masteryFor } from "@app/domain";
import { AppIcon, IconTile } from "@/components/app/icon";
import { VisualTimer } from "@/components/app/visual-timer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { playCue, usePreferences } from "@/lib/a11y";
import { useSkills } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

function Confetti() {
  const pieces = useMemo(
    () => Array.from({ length: 22 }, (_, i) => ({ left: (i * 37) % 100, delay: (i % 7) * 90, color: ["var(--highlight)", "var(--leaf)", "var(--pool)", "var(--orange)"][i % 4], round: i % 3 === 0 })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0">
      {pieces.map((p, i) => (
        <span key={i} className={cn("confetti absolute size-3.5 border-2 border-ink", p.round ? "rounded-full" : "rotate-12 rounded-sm")} style={{ left: `${p.left}%`, animationDelay: `${p.delay}ms`, backgroundColor: p.color }} />
      ))}
    </div>
  );
}

export default function GuidedTask() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const childId = useApp((s) => s.activeChildId)!;
  const occ = useApp((s) => s.occurrences.find((o) => o.id === id));
  const template = useApp((s) => s.templates.find((t) => t.id === occ?.templateId));
  const guardianName = useApp((s) => s.guardians.find((g) => g.id === s.currentGuardianId)?.name ?? "seu responsável");
  const helpSent = useApp((s) => s.helpRequests.some((h) => h.occurrenceId === id && !h.acknowledgedBy));
  const helpAcked = useApp((s) => s.helpRequests.some((h) => h.occurrenceId === id && h.acknowledgedBy));
  const start = useApp((s) => s.startTask);
  const toggleStep = useApp((s) => s.toggleStep);
  const finish = useApp((s) => s.finishTask);
  const requestHelp = useApp((s) => s.requestHelp);
  const prefs = usePreferences(childId);
  const skills = useSkills(childId);
  const simple = prefs.complexity === "simples";

  const [focus, setFocus] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [justFinished, setResult] = useState<null | "concluida" | "enviada">(null);
  const result = justFinished ?? (occ && (occ.status === "enviada" || occ.status === "concluida") ? occ.status : null);

  // Modo foco: tela cheia e sem nada do app interrompendo (ADR-0012)
  useEffect(() => {
    if (!focus) return;
    document.documentElement.requestFullscreen?.().catch(() => {});
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFocus(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [focus]);

  if (!occ || !template) {
    return (
      <div className="py-20 text-center">
        <p className="text-2xl font-bold">Tarefa não encontrada</p>
        <Button className="mt-4" nativeButton={false} render={<Link href="/crianca" />}>Voltar para Meu dia</Button>
      </div>
    );
  }

  const steps = template.steps.length ? template.steps : [{ id: "unica", label: template.title }];
  const started = !["agendada", "tentar_de_novo"].includes(occ.status);
  const doneSteps = template.steps.length ? occ.completedSteps : started && occ.completedSteps.includes("unica") ? ["unica"] : occ.completedSteps;
  const currentIdx = steps.findIndex((s) => !doneSteps.includes(s.id));
  const allDone = currentIdx === -1;
  const current = steps[currentIdx];
  const skill = skills.find((s) => s.skill.id === template.skillId);

  const complete = (evidence?: string) => {
    const to = finish(occ.id, evidence);
    setFocus(false);
    setResult(to);
    playCue(prefs, to === "concluida" ? "done" : "ok");
  };

  const onFinish = () => (template.confirmationLevel === "foto" ? setPhotoOpen(true) : complete());

  // ---------- Resultado ----------
  if (result) {
    const after = skill ? masteryFor(skill.xp) : null;
    return (
      <div className="relative flex min-h-[80dvh] flex-col items-center justify-center gap-4 overflow-hidden text-center">
        {result === "concluida" && !prefs.reducedMotion && <Confetti />}
        <span aria-hidden className={cn("animate-pop inline-flex size-32 items-center justify-center rounded-[2rem] border-2 border-ink shadow-[6px_6px_0_0_var(--ink-shadow)] [&_svg]:size-16", result === "concluida" ? "bg-highlight" : "bg-pool-soft")}>{result === "concluida" ? <Star className="fill-current" /> : <Send />}</span>
        <h1 className="text-3xl font-extrabold" role="status">
          {result === "concluida" ? "Você terminou!" : `Enviado para ${guardianName} ver`}
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          {result === "concluida"
            ? encouragement(template.title, steps.length)
            : "Assim que confirmarem, seus pontos entram. Enquanto isso, pode seguir para a próxima."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-highlight px-5 py-2 font-mono text-lg font-bold text-on-highlight shadow-[3px_3px_0_0_var(--ink-shadow)]">
            <Star aria-hidden className="size-5 fill-current" /> {result === "concluida" ? `+${template.points}` : `${template.points} a caminho`}
          </span>
          {skill && after && (
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-leaf-soft px-5 py-2 text-lg font-bold text-ink">
              <AppIcon name={skill.skill.icon} className="size-5" /> {skill.skill.name}: <AppIcon name={after.icon} className="size-5" /> {after.label}
            </span>
          )}
        </div>
        <Button size="xl" className="mt-4 w-full max-w-sm" onClick={() => router.push("/crianca")}>
          Voltar para Meu dia
        </Button>
      </div>
    );
  }

  const stepsView = (
    <ol className="flex flex-col gap-3" aria-label="Etapas">
      {steps.map((s, i) => {
        const done = doneSteps.includes(s.id);
        const isCurrent = i === currentIdx;
        if (simple && !isCurrent) return null;
        return (
          <li key={s.id}>
            <button
              type="button"
              disabled={!started}
              aria-pressed={done}
              onClick={() => {
                toggleStep(occ.id, s.id);
                if (!done) playCue(prefs, "tap");
              }}
              className={cn(
                "flex min-h-20 w-full items-center gap-4 rounded-2xl border-2 p-4 text-left text-xl font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring/50 disabled:opacity-60",
                done ? "border-ink bg-leaf-soft" : isCurrent ? "border-ink bg-card shadow-[4px_4px_0_0_var(--ink-shadow)]" : "border-ink/25 bg-card",
              )}
            >
              <span
                className={cn("flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink font-mono text-lg font-bold", done ? "bg-leaf text-success-foreground" : "bg-card text-ink")}
                aria-hidden
              >
                {done ? <Check className="size-5" strokeWidth={3.5} /> : i + 1}
              </span>
              <span className="flex-1">{s.label}</span>
              {isCurrent && !done && <span className="eyebrow rounded-full border-2 border-ink bg-highlight px-2 py-0.5 text-on-highlight">agora</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );

  const helpButton = (
    <Button variant="outline" size="xl" onClick={() => setHelpOpen(true)} disabled={helpSent} className="w-full">
      <Hand /> {helpSent ? "Ajuda a caminho…" : "Preciso de ajuda"}
    </Button>
  );

  // ---------- Modo foco ----------
  if (focus) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background p-6 text-center" role="dialog" aria-modal="true" aria-label={`Modo foco: ${template.title}`}>
        <Button variant="ghost" size="lg" className="absolute top-4 right-4" onClick={() => setFocus(false)}>
          <X /> Sair do foco
        </Button>
        <IconTile name={template.icon} size="lg" />
        <p className="text-lg font-bold text-muted-foreground">{template.title}</p>
        <VisualTimer minutes={template.estimatedMinutes} size={280} autoStart />
        {current ? (
          <button
            type="button"
            onClick={() => { toggleStep(occ.id, current.id); playCue(prefs, "tap"); }}
            className="flex min-h-24 w-full max-w-lg items-center justify-center gap-3 rounded-3xl border-2 border-ink bg-card px-6 font-display text-2xl font-extrabold shadow-[5px_5px_0_0_var(--ink-shadow)] outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
          >
            <span className="text-primary">{currentIdx + 1}/{steps.length}</span> {current.label} <Check className="size-8 text-primary" aria-hidden />
          </button>
        ) : (
          <Button size="xl" className="w-full max-w-lg" onClick={onFinish}>
            <Check /> Terminei!
          </Button>
        )}
        <p className="text-sm text-muted-foreground">Notificações do app silenciadas enquanto você foca.</p>
      </div>
    );
  }

  // ---------- Tarefa guiada ----------
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="lg" nativeButton={false} render={<Link href="/crianca" />}>
          <ArrowLeft /> Meu dia
        </Button>
      </div>

      <header className="flex items-center gap-4">
        <IconTile name={template.icon} size="xl" className="size-20 rounded-3xl [&_svg]:size-10" />
        <div>
          <h1 className="text-3xl font-extrabold">{template.title}</h1>
          <p className="text-lg text-muted-foreground">
            {template.estimatedMinutes} min · {steps.length} {steps.length === 1 ? "etapa" : "etapas"} · <Star aria-hidden className="inline size-4 fill-current align-[-2px]" /> {template.points}
          </p>
        </div>
      </header>

      {occ.status === "tentar_de_novo" && occ.note && (
        <p className="flex items-start gap-2 rounded-2xl border-2 border-ink bg-leaf-soft p-4 text-lg text-ink"><MessageCircle aria-hidden className="mt-1 size-5 shrink-0" /> {guardianName}: “{occ.note}”</p>
      )}
      {helpAcked && <p role="status" className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-leaf-soft p-4 text-lg font-semibold"><HandHeart aria-hidden className="size-6 shrink-0" /> {guardianName} viu seu pedido e está indo te ajudar.</p>}

      {!started ? (
        <div className="flex flex-col items-center gap-5 rounded-3xl border-2 border-ink bg-card p-6 shadow-[4px_4px_0_0_var(--ink-shadow)]">
          <VisualTimer minutes={template.estimatedMinutes} size={180} controls={false} />
          <Button size="xl" className="w-full max-w-sm" onClick={() => { start(occ.id); playCue(prefs, "tap"); }}>
            <Play className="fill-current" /> Começar
          </Button>
          <Button variant="outline" size="lg" onClick={() => { start(occ.id); setFocus(true); }}>
            <Focus /> Começar no modo foco
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-4">
            {simple && current && (
              <p className="text-center text-lg font-bold text-muted-foreground">Etapa {currentIdx + 1} de {steps.length}</p>
            )}
            {stepsView}
            {allDone ? (
              <Button size="xl" className="w-full" onClick={onFinish}>
                {template.confirmationLevel === "foto" ? <><Camera /> Tirar foto e enviar</> : <><Check /> Terminei!</>}
              </Button>
            ) : (
              <p className="text-center text-muted-foreground" aria-live="polite">
                {doneSteps.length} de {steps.length} etapas · toque na etapa quando terminar
              </p>
            )}
          </div>
          <div className="flex flex-col items-center gap-3">
            <VisualTimer minutes={template.estimatedMinutes} size={200} autoStart={occ.status === "em_andamento"} />
            <Button variant="secondary" size="lg" className="w-full" onClick={() => setFocus(true)}>
              <Focus /> Modo foco
            </Button>
          </div>
        </div>
      )}

      {helpButton}

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl">Pedir ajuda?</DialogTitle>
            <DialogDescription className="text-base">
              Pedir ajuda é coisa de quem está aprendendo. {guardianName} vai receber um aviso — você não perde nada.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="lg" onClick={() => setHelpOpen(false)}>Agora não</Button>
            <Button
              size="lg"
              onClick={() => {
                requestHelp(occ.id);
                setHelpOpen(false);
                playCue(prefs, "ok");
              }}
            >
              <Hand /> Sim, avisar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={photoOpen} onOpenChange={setPhotoOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl">Mostre como ficou</DialogTitle>
            <DialogDescription className="text-base">No celular, a câmera abre aqui. No protótipo, simulamos a foto.</DialogDescription>
          </DialogHeader>
          <div className="flex aspect-video items-center justify-center rounded-2xl border-2 border-ink bg-orange-soft" aria-hidden>
            <IconTile name={template.icon} size="xl" tone="paper" />
          </div>
          <DialogFooter>
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                setPhotoOpen(false);
                complete("foto.jpg");
              }}
            >
              <Camera /> Enviar foto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
