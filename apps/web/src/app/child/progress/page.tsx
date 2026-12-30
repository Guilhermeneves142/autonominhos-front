"use client";

import { Gift, HandHeart, Lock, Rocket, Star, TreeDeciduous, Trophy, type LucideIcon } from "lucide-react";
import { ACHIEVEMENT_LABEL, MASTERY_LEVELS, type AchievementCode } from "@app/domain";
import { AppIcon, IconTile } from "@/components/app/icon";
import { useProgress, useWeek } from "@/lib/data/progress";
import { usePoints } from "@/lib/data/rewards";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

const ACHIEVEMENT_ICON: Record<AchievementCode, LucideIcon> = {
  first_task: Rocket,
  ten_in_a_week: Trophy,
  self_reliant: TreeDeciduous,
  asked_for_help: HandHeart,
  first_experience: Gift,
  teaches_others: Star,
};

export default function ProgressPage() {
  const childId = useApp((s) => s.activeChildId)!;
  const { data: progress, error: progressError } = useProgress(childId);
  const { data: week, error: weekError } = useWeek(childId);
  const points = usePoints(childId);
  const error = progressError ?? weekError;

  if (!progress || !week) {
    return error ? (
      <p role="alert" className="rounded-2xl border-2 border-ink bg-orange-soft p-4 text-lg font-semibold text-ink">{error}</p>
    ) : (
      <p className="text-lg text-muted-foreground" aria-busy="true">Carregando…</p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Meu <span className="mark">progresso</span></h1>

      <section aria-labelledby="hab" className="flex flex-col gap-3">
        <h2 id="hab" className="text-xl font-extrabold">O que estou aprendendo</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {progress.skills.map(({ skill, xp, mastery }) => (
            <li key={skill.id} className="rounded-3xl border-2 border-ink bg-card p-4 shadow-[4px_4px_0_0_var(--ink-shadow)]">
              <div className="flex items-center gap-3">
                <IconTile name={skill.icon} size="lg" />
                <div className="flex-1">
                  <p className="font-display text-lg font-extrabold">{skill.name}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-leaf-soft px-2.5 py-0.5 text-sm font-bold">
                    <AppIcon name={mastery.icon} className="size-4" /> {mastery.label}
                  </p>
                </div>
              </div>
              <ol className="mt-3 grid grid-cols-4 gap-1" aria-label={`Nível ${mastery.index + 1} de 4`}>
                {MASTERY_LEVELS.map((lvl, i) => (
                  <li key={lvl.label} className="flex flex-col items-center gap-1">
                    <span
                      className={cn("h-3.5 w-full rounded-full border-2 border-ink", i < mastery.index ? "bg-leaf" : i === mastery.index ? "bg-highlight" : "bg-card")}
                      aria-hidden
                    />
                    <AppIcon name={lvl.icon} className={cn("size-4", i === mastery.index ? "text-ink" : "text-muted-foreground/60")} />
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-sm text-muted-foreground">
                {mastery.next ? `${mastery.toNext === 1 ? "Falta 1 tarefa" : `Faltam ${mastery.toNext} tarefas`} para "${mastery.next}"` : "Você chegou ao topo!"} · {xp} {xp === 1 ? "feita" : "feitas"} no total
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="semana" className="rounded-3xl border-2 border-ink bg-card p-4 shadow-[4px_4px_0_0_var(--ink-shadow)]">
        <h2 id="semana" className="text-xl font-extrabold">Minha semana</h2>
        <ul className="mt-3 grid grid-cols-7 gap-2">
          {week.byDay.map((d) => (
            <li key={d.date} className="flex flex-col items-center gap-1" aria-label={`${d.label}: ${d.done} de ${d.total}`}>
              <span className="font-mono text-xs font-semibold uppercase text-muted-foreground">{d.label}</span>
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-full border-2 border-ink font-mono text-sm font-bold",
                  d.total && d.done === d.total ? "bg-leaf text-success-foreground" : d.done ? "bg-highlight-soft" : "bg-card",
                )}
              >
                {d.done}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-muted-foreground">Nenhum dia é perdido: o que não deu certo hoje, a gente tenta amanhã.</p>
      </section>

      <section aria-labelledby="conq" className="flex flex-col gap-3">
        <h2 id="conq" className="text-xl font-extrabold">Conquistas</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {progress.achievements.map(({ code, earned }) => {
            const Icon = earned ? ACHIEVEMENT_ICON[code] : Lock;
            const { title, description } = ACHIEVEMENT_LABEL[code];
            return (
              <li key={code} className={cn("flex flex-col items-center gap-1.5 rounded-3xl border-2 p-4 text-center", earned ? "border-ink bg-highlight-soft shadow-[3px_3px_0_0_var(--ink-shadow)]" : "border-dashed border-ink/40 text-muted-foreground")}>
                <span aria-hidden className={cn("inline-flex size-14 items-center justify-center rounded-2xl border-2 [&_svg]:size-7", earned ? "border-ink bg-highlight" : "border-ink/30 bg-muted")}><Icon /></span>
                <p className="font-display font-extrabold leading-tight">{title}</p>
                <p className="text-sm text-muted-foreground">{description}</p>
                <span className="sr-only">{earned ? "conquistada" : "ainda não"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="text-center text-muted-foreground">
        Você tem <strong className="text-foreground">{points ?? "…"} pontos</strong> para trocar na loja. Trocar pontos não mexe no que você aprendeu.
      </p>
    </div>
  );
}
