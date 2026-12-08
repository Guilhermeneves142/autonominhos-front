"use client";

import { useMemo } from "react";
import { Gift, HandHeart, Lock, Rocket, Star, TreeDeciduous, Trophy } from "lucide-react";
import { MASTERY_LEVELS } from "@app/domain";
import { AppIcon, IconTile } from "@/components/app/icon";
import { useBalance, useSkills, useWeekStats } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function ProgressPage() {
  const childId = useApp((s) => s.activeChildId)!;
  const skills = useSkills(childId);
  const week = useWeekStats(childId);
  const points = useBalance(childId);
  const helpCount = useApp((s) => s.helpRequests.filter((h) => h.childId === childId).length);
  const redemptions = useApp((s) => s.redemptions);

  const achievements = useMemo(() => {
    const list = [
      { icon: Rocket, title: "Semana começou", desc: "Fez a primeira tarefa da semana", got: week.done > 0 },
      { icon: Trophy, title: "Dez de dez", desc: "10 tarefas feitas nesta semana", got: week.done >= 10 },
      { icon: TreeDeciduous, title: "Consigo sozinho", desc: "Chegou a esse nível em uma habilidade", got: skills.some((s) => s.mastery.index >= 2) },
      { icon: HandHeart, title: "Pedir ajuda também é coragem", desc: "Pediu ajuda quando precisou", got: helpCount > 0 },
      { icon: Gift, title: "Primeira experiência", desc: "Trocou pontos por um momento em família", got: redemptions.some((r) => r.childId === childId) },
      { icon: Star, title: "Ensino os outros", desc: "Dominou de verdade uma habilidade", got: skills.some((s) => s.mastery.index === 3) },
    ];
    return list;
  }, [week.done, skills, helpCount, redemptions, childId]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Meu <span className="mark">progresso</span></h1>

      <section aria-labelledby="hab" className="flex flex-col gap-3">
        <h2 id="hab" className="text-xl font-extrabold">O que estou aprendendo</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {skills.map(({ skill, xp, mastery }) => (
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
                {mastery.next ? `Faltam ${mastery.toNext} tarefas para "${mastery.next}"` : "Você chegou ao topo!"} · {xp} feitas no total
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
          {achievements.map((a) => (
            <li key={a.title} className={cn("flex flex-col items-center gap-1.5 rounded-3xl border-2 p-4 text-center", a.got ? "border-ink bg-highlight-soft shadow-[3px_3px_0_0_var(--ink-shadow)]" : "border-dashed border-ink/40 text-muted-foreground")}>
              <span aria-hidden className={cn("inline-flex size-14 items-center justify-center rounded-2xl border-2 [&_svg]:size-7", a.got ? "border-ink bg-highlight" : "border-ink/30 bg-muted")}>{a.got ? <a.icon /> : <Lock />}</span>
              <p className="font-display font-extrabold leading-tight">{a.title}</p>
              <p className="text-sm text-muted-foreground">{a.desc}</p>
              <span className="sr-only">{a.got ? "conquistada" : "ainda não"}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-center text-muted-foreground">
        Você tem <strong className="text-foreground">{points} pontos</strong> para trocar na loja.
      </p>
    </div>
  );
}
