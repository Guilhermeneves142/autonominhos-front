"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertCircle, ArrowRight, Check, Hand } from "lucide-react";
import { toast } from "sonner";
import { SCHOOL_KIND_LABEL, suggestsAutonomy } from "@app/domain";
import { ChildAvatar, ChildFilter, PageHeader } from "@/components/app/bits";
import { AppIcon, IconTile } from "@/components/app/icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useApp } from "@/lib/store";
import {
  formatDay,
  relativeTime,
  todayIso,
  useApprovalQueue,
  useBalance,
  useSkills,
  useWeekStats,
  whenLabel,
} from "@/lib/selectors";
import { cn } from "@/lib/utils";

function WeekStrip({ childId }: { childId: string }) {
  const stats = useWeekStats(childId);
  const today = todayIso();
  return (
    <div className="grid grid-cols-7 gap-1.5" role="list" aria-label="Semana">
      {stats.byDay.map((d) => {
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

function ChildWeekCard({ childId }: { childId: string }) {
  const child = useApp((s) => s.children.find((c) => c.id === childId)!);
  const stats = useWeekStats(childId);
  const points = useBalance(childId);
  const skills = useSkills(childId);
  const top = [...skills].sort((a, b) => b.xp - a.xp)[0];
  const ready = skills.find((s) => suggestsAutonomy(s.xp) && s.mastery.index === 2);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <ChildAvatar child={child} size="lg" />
        <div className="flex-1">
          <CardTitle className="text-xl font-extrabold">{child.name}</CardTitle>
          <CardDescription>{child.grade}</CardDescription>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-extrabold tabular-nums">{points}</p>
          <p className="eyebrow text-muted-foreground">pontos</p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border-2 border-ink bg-leaf-soft p-2">
            <dt className="text-xs font-semibold text-muted-foreground">Feitas</dt>
            <dd className="font-display text-2xl font-extrabold tabular-nums">{stats.done}</dd>
          </div>
          <div className="rounded-xl border-2 border-ink bg-highlight-soft p-2">
            <dt className="text-xs font-semibold text-muted-foreground">Aguardando</dt>
            <dd className="font-display text-2xl font-extrabold tabular-nums">{stats.waiting}</dd>
          </div>
          <div className="rounded-xl border-2 border-ink bg-card p-2">
            <dt className="text-xs font-semibold text-muted-foreground">Pendentes</dt>
            <dd className="font-display text-2xl font-extrabold tabular-nums">{stats.pending}</dd>
          </div>
        </dl>
        <WeekStrip childId={childId} />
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

export default function ParentHome() {
  const guardian = useApp((s) => s.guardians.find((g) => g.id === s.currentGuardianId)!);
  const children = useApp((s) => s.children);
  const events = useApp((s) => s.schoolEvents);
  const helpRequests = useApp((s) => s.helpRequests);
  const help = useMemo(() => helpRequests.filter((h) => !h.acknowledgedBy), [helpRequests]);
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  const ack = useApp((s) => s.acknowledgeHelp);
  const queue = useApprovalQueue();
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
            const child = children.find((c) => c.id === h.childId)!;
            const occ = occurrences.find((o) => o.id === h.occurrenceId);
            const t = templates.find((x) => x.id === occ?.templateId);
            return (
              <div key={h.id} role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink bg-orange-soft p-4 shadow-[4px_4px_0_0_var(--ink-shadow)]">
                <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-ink bg-orange"><Hand className="size-5" /></span>
                <p className="flex-1">
                  <strong>{child.name}</strong> pediu ajuda em <strong>{t?.title}</strong> · {relativeTime(h.at)}
                </p>
                <Button
                  onClick={() => {
                    ack(h.id);
                    toast.success(`${child.name} vai ver que você está a caminho`);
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
            {queue.length}
          </span>
          <span className="flex-1">
            <span className="block font-display text-xl font-extrabold">
              {queue.length === 1 ? "tarefa aguardando confirmação" : "tarefas aguardando confirmação"}
            </span>
            <span className="text-sm">Aprove com 1 toque ou todas de uma vez</span>
          </span>
          <ArrowRight aria-hidden />
        </Link>
        <Card size="sm">
          <CardContent className="flex items-center gap-3">
            <AlertCircle className="size-5 shrink-0" aria-hidden />
            <p className="text-sm">
              <strong>Resumo de hoje:</strong> {occurrences.filter((o) => o.date === todayIso() && o.status === "completed").length} tarefas feitas,{" "}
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
            <ChildWeekCard key={c.id} childId={c.id} />
          ))}
        </section>

        <section aria-labelledby="escola-titulo">
          <Card>
            <CardHeader>
              <CardTitle id="escola-titulo" className="text-lg font-extrabold">Próximos na escola</CardTitle>
              <CardDescription>Provas, entregas e eventos (FIAP School + manuais)</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {upcoming.map((e) => {
                  const child = children.find((c) => c.id === e.childId)!;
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
