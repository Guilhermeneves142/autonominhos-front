"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertCircle, ArrowRight, Check, Hand, HandHeart } from "lucide-react";
import { toast } from "sonner";
import { SCHOOL_KIND_LABEL, suggestsAutonomy, type Child } from "@app/domain";
import { ChildAvatar, ChildFilter, PageHeader } from "@/components/app/bits";
import { AppIcon, IconTile } from "@/components/app/icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAgenda } from "@/lib/data/agenda";
import { useOpenHelp, usePendingCount } from "@/lib/data/approvals";
import { useProgress, useWeek, type Week } from "@/lib/data/progress";
import { usePoints } from "@/lib/data/rewards";
import { formatDay, relativeTime, todayIso, whenLabel } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

const times = (n: number, one: string, many: string) => (n ? [`${n} ${n === 1 ? one : many}`] : []);

function WeekStrip({ week }: { week: Week }) {
  const today = todayIso();
  return (
    <div className="grid grid-cols-7 gap-1.5" role="list" aria-label="Semana">
      {week.byDay.map((d) => {
        const pct = d.total ? d.done / d.total : 0;
        return (
          <div
            key={d.date}
            role="listitem"
            aria-label={`${d.label}: ${d.done} feitas, ${d.waiting} aguardando, ${d.pending} pendentes de ${d.total}`}
            className={cn("flex flex-col items-center gap-1 rounded-xl border-2 p-1.5", d.date === today ? "border-ink bg-highlight-soft" : "border-transparent")}
          >
            <span className="font-mono text-[0.7rem] font-semibold uppercase text-muted-foreground">{d.label}</span>
            <div className="relative h-14 w-3.5 overflow-hidden rounded-full border-2 border-ink bg-card" aria-hidden>
              <div className="absolute bottom-0 w-full bg-leaf" style={{ height: `${pct * 100}%` }} />
              {d.waiting > 0 && (
                <div className="absolute w-full bg-highlight" style={{ bottom: `${pct * 100}%`, height: `${(d.waiting / d.total) * 100}%` }} />
              )}
            </div>
            <span className="font-mono text-xs tabular-nums">{d.total ? `${d.done}/${d.total}` : "–"}</span>
          </div>
        );
      })}
    </div>
  );
}

function ChildWeekCard({ child }: { child: Child }) {
  const { data: week, error: weekError } = useWeek(child.id);
  const { data: progress, error: progressError } = useProgress(child.id);
  const points = usePoints(child.id);
  const error = weekError ?? progressError;
  const ready = progress?.skills.find((s) => suggestsAutonomy(s.xp) && s.mastery.index === 2);
  const top = [...(progress?.skills ?? [])].sort((a, b) => b.xp - a.xp).find((s) => s.xp > 0);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <ChildAvatar child={child} size="lg" />
        <div className="flex-1">
          <CardTitle className="text-xl font-extrabold">{child.name}</CardTitle>
          <CardDescription>{child.grade}</CardDescription>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-extrabold tabular-nums">{points ?? "–"}</p>
          <p className="eyebrow text-muted-foreground">pontos</p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {error && <p role="alert" className="font-semibold">{error}</p>}
        {!error && !week && <p className="text-muted-foreground" aria-busy="true">Carregando…</p>}
        {week && (<>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border-2 border-ink bg-leaf-soft p-2">
            <dt className="text-xs font-semibold text-muted-foreground">Feitas</dt>
            <dd className="font-display text-2xl font-extrabold tabular-nums">{week.done}</dd>
          </div>
          <div className="rounded-xl border-2 border-ink bg-highlight-soft p-2">
            <dt className="text-xs font-semibold text-muted-foreground">Aguardando</dt>
            <dd className="font-display text-2xl font-extrabold tabular-nums">{week.waiting}</dd>
          </div>
          <div className="rounded-xl border-2 border-ink bg-card p-2">
            <dt className="text-xs font-semibold text-muted-foreground">Pendentes</dt>
            <dd className="font-display text-2xl font-extrabold tabular-nums">{week.pending}</dd>
          </div>
        </dl>
        <WeekStrip week={week} />
        {week.skills.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-muted-foreground">Praticou nesta semana</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {week.skills.map(({ skill, done }) => (
                <li key={skill.id} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-leaf-soft px-2.5 py-0.5 text-sm font-bold text-ink">
                  <AppIcon name={skill.icon} className="size-4" /> {skill.name} <span className="font-mono tabular-nums" aria-label={`${done} tarefas`}>{done}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {week.needsSupport.length > 0 && (
          <div className="rounded-xl border-2 border-ink/25 p-3 text-sm">
            <p className="flex items-center gap-2 font-semibold"><HandHeart aria-hidden className="size-4 shrink-0" /> Onde um apoio ajuda mais</p>
            <ul className="mt-2 flex flex-col gap-2">
              {week.needsSupport.map((n) => (
                <li key={n.templateId} className="flex items-center gap-2">
                  <IconTile name={n.icon} size="sm" />
                  <span className="flex-1">
                    <strong>{n.title}</strong>
                    <span className="block text-muted-foreground">
                      {[...times(n.helpRequests, "pedido de ajuda", "pedidos de ajuda"), ...times(n.retries, "nova tentativa", "novas tentativas")].join(" · ")}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        </>)}
        {top && (
          <p className="text-sm">
            <AppIcon name={top.skill.icon} className="mr-1 inline size-4 align-[-2px]" /> Mais forte em <strong>{top.skill.name}</strong> · <AppIcon name={top.mastery.icon} className="mr-0.5 inline size-4 align-[-2px] text-leaf" /> {top.mastery.label}
          </p>
        )}
        {ready && (
          <p className="rounded-xl border-2 border-dashed border-ink/40 bg-highlight-soft p-3 text-sm text-ink">
            <strong>Autonomia:</strong> {child.name} chegou em &quot;Consigo sozinho&quot; em {ready.skill.name}. Que tal mudar essas tarefas para &quot;Confio em você&quot;?
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** Soma do dia de todos os filhos, com o que os cartões já buscaram. */
function DoneToday({ kids }: { kids: Child[] }) {
  return kids.length === 0 ? "nenhuma tarefa ainda" : kids.map((c, i) => <span key={c.id}>{i > 0 && ", "}<DoneTodayOf child={c} /></span>);
}
function DoneTodayOf({ child }: { child: Child }) {
  const today = todayIso();
  const day = useWeek(child.id).data?.byDay.find((d) => d.date === today);
  return `${child.name} fez ${day ? `${day.done} de ${day.total}` : "…"}`;
}

export default function ParentHome() {
  const guardian = useApp((s) => s.guardians.find((g) => g.id === s.currentGuardianId)!);
  const children = useApp((s) => s.children);
  const { events, error: agendaError } = useAgenda({ windows: 1, showHomework: false, focusId: null });
  const { items: help, acknowledge } = useOpenHelp();
  const pendingCount = usePendingCount();
  const [filter, setFilter] = useState<string>("todos");

  const upcoming = useMemo(
    () => events.filter((e) => e.date >= todayIso()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5),
    [events],
  );
  const visibleChildren = filter === "todos" ? children : children.filter((c) => c.id === filter);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <>
      <PageHeader
        title={`${greeting}, ${guardian.name}!`}
        description={`Semana de ${formatDay(todayIso())}. Uma visão rápida do que foi feito, do que falta e do que espera você.`}
      />

      {help.length > 0 && (
        <section aria-labelledby="ajuda-titulo" className="mb-6 flex flex-col gap-2">
          <h2 id="ajuda-titulo" className="sr-only">Pedidos de ajuda</h2>
          {help.map((h) => {
            const child = children.find((c) => c.id === h.childId);
            if (!child) return null; // a família ainda está sendo recarregada
            return (
              <div key={h.id} role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink bg-orange-soft p-4 shadow-[4px_4px_0_0_var(--ink-shadow)]">
                <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-ink bg-orange"><Hand className="size-5" /></span>
                <p className="flex-1">
                  <strong>{child.name}</strong> pediu ajuda em <strong>{h.taskTitle}</strong> · {relativeTime(h.at)}
                </p>
                <Button
                  onClick={async () => {
                    if (await acknowledge(h.id)) toast.success(`${child.name} vai ver que você está a caminho`);
                  }}
                >
                  <Check /> Estou indo
                </Button>
              </div>
            );
          })}
        </section>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-[1fr_320px]">
        <Link
          href="/parents/approvals"
          className="flex items-center gap-4 rounded-2xl border-2 border-ink bg-highlight p-5 text-on-highlight shadow-[5px_5px_0_0_var(--ink-shadow)] transition-all outline-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_0_var(--ink-shadow)] focus-visible:ring-4 focus-visible:ring-ring/40"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl border-2 border-ink bg-card font-display text-3xl font-extrabold text-foreground tabular-nums">
            {pendingCount}
          </span>
          <span className="flex-1">
            <span className="block font-display text-xl font-extrabold">
              {pendingCount === 1 ? "tarefa aguardando confirmação" : "tarefas aguardando confirmação"}
            </span>
            <span className="text-sm">Aprove com 1 toque ou todas de uma vez</span>
          </span>
          <ArrowRight aria-hidden />
        </Link>
        <Card size="sm">
          <CardContent className="flex items-center gap-3">
            <AlertCircle className="size-5 shrink-0" aria-hidden />
            <p className="text-sm">
              <strong>Resumo de hoje:</strong> <DoneToday kids={children} />.{" "}
              {upcoming.filter((e) => whenLabel(e.date) === "amanhã").length} compromisso(s) da escola amanhã.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <ChildFilter value={filter} onChange={setFilter} kids={children} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <section aria-label="Progresso da semana por filho" className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          {visibleChildren.map((c) => (
            <ChildWeekCard key={c.id} child={c} />
          ))}
        </section>

        <section aria-labelledby="escola-titulo">
          <Card>
            <CardHeader>
              <CardTitle id="escola-titulo" className="text-lg font-extrabold">Próximos na escola</CardTitle>
              <CardDescription>Provas, entregas e eventos (FIAP School + manuais)</CardDescription>
            </CardHeader>
            <CardContent>
              {agendaError && <p role="alert" className="mb-3 font-semibold">{agendaError}</p>}
              <ul className="flex flex-col gap-3">
                {upcoming.map((e) => {
                  const child = children.find((c) => c.id === e.childId);
                  if (!child) return null; // a família ainda está sendo recarregada
                  const kind = SCHOOL_KIND_LABEL[e.kind];
                  return (
                    <li key={e.id} className="flex items-start gap-3">
                      <IconTile name={kind.icon} size="sm" tone={e.kind === "exam" ? "orange" : e.kind === "assignment" ? "blue" : "lilac"} />
                      <div className="flex-1">
                        <p className="font-semibold leading-tight">{e.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {child.name} · {kind.label} · <strong className="text-foreground">{whenLabel(e.date)}</strong>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Button variant="outline" className="mt-4 w-full" nativeButton={false} render={<Link href="/parents/agenda" />}>
                Ver agenda completa
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </>
  );
}
