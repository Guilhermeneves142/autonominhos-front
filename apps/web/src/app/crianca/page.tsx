"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, MessageCircle, Play, Rainbow, School } from "lucide-react";
import { PERIODS, SCHOOL_KIND_LABEL, STATUS_LABEL, type Period, type TimelineItem } from "@app/domain";
import { StatusBadge } from "@/components/app/bits";
import { AppIcon, IconTile } from "@/components/app/icon";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/lib/a11y";
import { currentPeriod, todayIso, useTimeline, whenLabel } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

type TaskItem = Extract<TimelineItem, { kind: "tarefa" }>;

const PERIOD_STYLE: Record<Period, string> = {
  manha: "bg-highlight-soft",
  tarde: "bg-pool-soft",
  noite: "bg-lilac-soft",
};

const isOpen = (i: TaskItem) => ["agendada", "em_andamento", "pausada", "tentar_de_novo"].includes(i.occurrence.status);

function HeroTask({ item }: { item: TaskItem }) {
  const { template: t, occurrence: o } = item;
  const verb = o.status === "em_andamento" || o.status === "pausada" ? "Continuar" : o.status === "tentar_de_novo" ? "Tentar de novo" : "Começar";
  return (
    <section aria-label="Atividade de agora" className="animate-pop flex flex-col items-center rounded-3xl border-2 border-ink bg-card p-6 text-center shadow-[6px_6px_0_0_var(--ink-shadow)]">
      <p className="eyebrow rounded-full border-2 border-ink bg-highlight px-3 py-0.5 text-on-highlight">Agora</p>
      <IconTile name={t.icon} size="xl" className="my-5" />
      <h2 className="text-3xl font-extrabold sm:text-4xl">{t.title}</h2>
      <p className="mt-1 font-mono text-sm text-muted-foreground">
        {t.time} · {t.estimatedMinutes} min{t.steps.length > 0 && ` · ${t.steps.length} etapas`}
      </p>
      {o.status === "tentar_de_novo" && o.note && (
        <p className="mx-auto mt-3 flex max-w-sm items-start gap-2 rounded-2xl border-2 border-ink bg-leaf-soft p-3 text-left text-ink"><MessageCircle aria-hidden className="mt-0.5 size-5 shrink-0" /> “{o.note}”</p>
      )}
      <Button size="xl" className="mt-5 w-full max-w-sm" nativeButton={false} render={<Link href={`/crianca/tarefa/${o.id}`} />}>
        <Play className="fill-current" /> {verb}
      </Button>
    </section>
  );
}

function ChoiceCard({ items, title }: { items: TaskItem[]; title: string }) {
  const choose = useApp((s) => s.chooseOption);
  return (
    <section aria-label={title} className="rounded-3xl border-2 border-dashed border-ink bg-leaf-soft p-5">
      <p className="eyebrow w-fit rounded-full border-2 border-ink bg-card px-3 py-0.5 text-ink">Eu escolho</p>
      <h2 className="mt-2 text-2xl font-extrabold">{title}</h2>
      <p className="text-muted-foreground">Escolha uma. Você decide!</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {items.map((i) => (
          <li key={i.occurrence.id}>
            <button
              type="button"
              onClick={() => choose(i.occurrence.id)}
              className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-card p-4 text-center font-display text-lg font-extrabold shadow-[4px_4px_0_0_var(--ink-shadow)] transition-all outline-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_0_var(--ink-shadow)] focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              <IconTile name={i.template.icon} size="lg" />
              {i.template.title}
              <span className="font-mono text-xs text-muted-foreground">{i.template.estimatedMinutes} min</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function MyDay() {
  const childId = useApp((s) => s.activeChildId)!;
  const child = useApp((s) => s.children.find((c) => c.id === childId)!);
  const groups = useApp((s) => s.choiceGroups);
  const allEvents = useApp((s) => s.schoolEvents);
  const moveOrder = useApp((s) => s.moveOrder);
  const prefs = usePreferences(childId);
  const simple = prefs.complexity === "simples";
  const timeline = useTimeline(childId);
  // Abre no período atual; se ele já terminou, pula para o próximo com algo a fazer
  const [period, setPeriod] = useState<Period>(() => {
    const order: Period[] = ["manha", "tarde", "noite"];
    const now = currentPeriod();
    const hasOpen = (p: Period) =>
      timeline.some((i) => i.kind === "tarefa" && i.period === p && isOpen(i as TaskItem));
    return order.slice(order.indexOf(now)).find(hasOpen) ?? now;
  });
  const tomorrow = useMemo(
    () => allEvents.filter((e) => e.childId === childId && whenLabel(e.date) === "amanhã"),
    [allEvents, childId],
  );

  const tasks = timeline.filter((i): i is TaskItem => i.kind === "tarefa" && i.occurrence.status !== "nao_realizada");
  const dayDone = tasks.filter((i) => ["concluida", "enviada"].includes(i.occurrence.status)).length;

  const inPeriod = timeline.filter((i) => i.period === period);
  const periodTasks = inPeriod.filter((i): i is TaskItem => i.kind === "tarefa" && i.occurrence.status !== "nao_realizada");
  const school = inPeriod.filter((i) => i.kind === "escola");

  // "Eu escolho": opções de um grupo ainda sem escolha
  const pendingChoice = (() => {
    const byGroup = new Map<string, TaskItem[]>();
    periodTasks.forEach((i) => {
      if (i.template.choiceGroupId) byGroup.set(i.template.choiceGroupId, [...(byGroup.get(i.template.choiceGroupId) ?? []), i]);
    });
    for (const [gid, items] of byGroup) {
      if (items.length > 1 && items.every((i) => i.occurrence.status === "agendada")) {
        return { title: groups.find((g) => g.id === gid)?.title ?? "Escolha uma atividade", items };
      }
    }
    return null;
  })();

  const listTasks = periodTasks.filter((i) => !pendingChoice?.items.includes(i));
  const hero = listTasks.find(isOpen);
  const rest = listTasks.filter((i) => i !== hero);
  const next = rest.find(isOpen);

  const hour = new Date().getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{hello}, <span className="mark">{child.name}!</span></h1>
        <p className="text-lg text-muted-foreground">
          Hoje você já fez <strong className="text-foreground">{dayDone} de {tasks.length}</strong> tarefas.
        </p>
        <div className="mt-3 flex gap-1.5" aria-hidden>
          {tasks.map((i) => (
            <span key={i.occurrence.id} className={cn("h-3.5 flex-1 rounded-full border-2 border-ink", ["concluida", "enviada"].includes(i.occurrence.status) ? "bg-leaf" : "bg-card")} />
          ))}
        </div>
      </div>

      {tomorrow.length > 0 && !simple && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-highlight-soft p-3 text-ink">
          <IconTile name={SCHOOL_KIND_LABEL[tomorrow[0].kind].icon} tone="paper" size="sm" />
          <p>
            <strong>Amanhã na escola:</strong> {tomorrow[0].title}
            {tomorrow[0].subject && ` · ${tomorrow[0].subject}`}
          </p>
        </div>
      )}

      <div role="tablist" aria-label="Período do dia" className="grid grid-cols-3 gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={period === p.id}
            onClick={() => setPeriod(p.id)}
            className={cn(
              "flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 font-bold outline-none transition-all focus-visible:ring-4 focus-visible:ring-ring/40",
              PERIOD_STYLE[p.id],
              period === p.id ? "border-ink text-ink shadow-[3px_3px_0_0_var(--ink-shadow)]" : "border-ink/20 text-ink/70",
            )}
          >
            <AppIcon name={p.icon} className="size-6" />
            {p.label}
          </button>
        ))}
      </div>

      {school.length > 0 &&
        school.map((s) =>
          s.kind === "escola" ? (
            <div key={s.event.id} className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-pool-soft p-4">
              <span aria-hidden className="inline-flex size-12 items-center justify-center rounded-2xl border-2 border-ink bg-card"><School className="size-6" /></span>
              <div>
                <p className="eyebrow">Na escola · {s.time}</p>
                <p className="font-display text-lg font-extrabold">{s.event.title}</p>
                {s.event.subject && <p className="text-muted-foreground">{s.event.subject}</p>}
              </div>
            </div>
          ) : null,
        )}

      {pendingChoice && <ChoiceCard items={pendingChoice.items} title={pendingChoice.title} />}

      {hero && !(simple && pendingChoice) ? (
        <HeroTask item={hero} />
      ) : (
        !pendingChoice && (
          <div className="flex flex-col items-center rounded-3xl border-2 border-ink bg-leaf-soft p-8 text-center">
            <span aria-hidden className="inline-flex size-16 items-center justify-center rounded-2xl border-2 border-ink bg-card"><Rainbow className="size-8" /></span>
            <p className="mt-2 text-2xl font-extrabold">Tudo certo por aqui!</p>
            <p className="text-muted-foreground">Nada esperando você neste período.</p>
          </div>
        )
      )}

      {simple ? (
        (pendingChoice ? hero : next) && (
          <p className="text-center text-lg text-muted-foreground">
            Depois: <AppIcon name={(pendingChoice ? hero : next)!.template.icon} className="inline size-5 align-[-4px]" />{" "}
            <strong className="text-foreground">{(pendingChoice ? hero : next)!.template.title}</strong>
          </p>
        )
      ) : (
        rest.length > 0 && (
          <section aria-labelledby="resto">
            <h2 id="resto" className="mb-2 text-lg font-extrabold">
              Neste período <span className="text-sm font-semibold text-muted-foreground">· você pode mudar a ordem</span>
            </h2>
            <ol className="flex flex-col gap-2">
              {rest.map((i) => {
                const done = ["concluida", "enviada"].includes(i.occurrence.status);
                return (
                  <li key={i.occurrence.id} className={cn("flex items-center gap-3 rounded-2xl border-2 border-ink bg-card p-3", done ? "bg-muted/60" : "shadow-[3px_3px_0_0_var(--ink-shadow)]")}>
                    <IconTile name={i.template.icon} />
                    <Link href={`/crianca/tarefa/${i.occurrence.id}`} className="flex-1 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                      <span className="block font-display text-lg font-extrabold">{i.template.title}</span>
                      <span className="text-sm text-muted-foreground">{i.template.time} · {STATUS_LABEL[i.occurrence.status]}</span>
                    </Link>
                    {done ? (
                      <StatusBadge status={i.occurrence.status} />
                    ) : (
                      <div className="flex flex-col gap-1">
                        <Button variant="outline" size="icon" aria-label={`Fazer ${i.template.title} antes`} onClick={() => moveOrder(i.occurrence.id, -1)}>
                          <ArrowUp />
                        </Button>
                        <Button variant="outline" size="icon" aria-label={`Fazer ${i.template.title} depois`} onClick={() => moveOrder(i.occurrence.id, 1)}>
                          <ArrowDown />
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        )
      )}
      <p className="sr-only">Data de hoje: {todayIso()}</p>
    </div>
  );
}
