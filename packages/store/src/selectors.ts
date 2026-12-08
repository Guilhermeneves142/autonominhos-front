import { useMemo } from "react";
import {
  type Period,
  type TaskTemplate,
  addDays,
  balance,
  buildTimeline,
  isoDate,
  masteryFor,
  periodForHour,
  startOfWeek,
} from "@app/domain";
import { useApp } from "./store";

export const todayIso = () => isoDate(new Date());
export const currentPeriod = (): Period => periodForHour(new Date().getHours());

export function useChild(childId: string | null | undefined) {
  return useApp((s) => s.children.find((c) => c.id === childId));
}

export function useBalance(childId: string) {
  const points = useApp((s) => s.points);
  return useMemo(() => balance(points, childId), [points, childId]);
}

export function useTemplatesById() {
  const templates = useApp((s) => s.templates);
  return useMemo(() => new Map(templates.map((t) => [t.id, t])), [templates]);
}

/** Linha do tempo do dia da criança: tarefas + escola (C01, P07). */
export function useTimeline(childId: string, date = todayIso()) {
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  const events = useApp((s) => s.schoolEvents);
  return useMemo(
    () =>
      buildTimeline(
        occurrences.filter((o) => o.childId === childId && o.date === date),
        templates.filter((t) => !t.archived),
        events.filter((e) => e.childId === childId && e.date === date),
      ),
    [occurrences, templates, events, childId, date],
  );
}

export interface WeekStats {
  done: number;
  pending: number;
  waiting: number;
  total: number;
  byDay: { date: string; label: string; done: number; waiting: number; pending: number; total: number }[];
}

export function useWeekStats(childId?: string): WeekStats {
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  return useMemo(() => {
    const monday = startOfWeek(new Date());
    const today = todayIso();
    const tpl = new Map(templates.map((t) => [t.id, t]));
    const relevant = occurrences.filter(
      (o) => (!childId || o.childId === childId) && !tpl.get(o.templateId)?.archived && o.status !== "nao_realizada",
    );
    const byDay = Array.from({ length: 7 }, (_, i) => {
      const date = isoDate(addDays(monday, i));
      const list = relevant.filter((o) => o.date === date);
      return {
        date,
        label: new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(addDays(monday, i)).replace(".", ""),
        done: list.filter((o) => o.status === "concluida").length,
        waiting: list.filter((o) => o.status === "enviada").length,
        pending: list.filter((o) => !["concluida", "enviada"].includes(o.status) && date <= today).length,
        total: list.length,
      };
    });
    const sum = (k: "done" | "waiting" | "pending" | "total") => byDay.reduce((a, d) => a + d[k], 0);
    return { done: sum("done"), waiting: sum("waiting"), pending: sum("pending"), total: sum("total"), byDay };
  }, [occurrences, templates, childId]);
}

/** XP por habilidade = histórico + tarefas concluídas ligadas a ela (R9). */
export function useSkills(childId: string) {
  const skills = useApp((s) => s.skills);
  const base = useApp((s) => s.skillXpBase[childId]);
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  return useMemo(() => {
    const tpl = new Map(templates.map((t) => [t.id, t]));
    return skills.map((skill) => {
      const earned = occurrences.filter(
        (o) => o.childId === childId && o.status === "concluida" && tpl.get(o.templateId)?.skillId === skill.id,
      ).length;
      const xp = (base?.[skill.id] ?? 0) + earned;
      return { skill, xp, earned, mastery: masteryFor(xp) };
    });
  }, [skills, base, occurrences, templates, childId]);
}

export function useApprovalQueue() {
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  return useMemo(() => {
    const tpl = new Map(templates.map((t) => [t.id, t]));
    return occurrences
      .filter((o) => o.status === "enviada")
      .map((o) => ({ occurrence: o, template: tpl.get(o.templateId) as TaskTemplate }))
      .sort((a, b) => (b.occurrence.submittedAt ?? "").localeCompare(a.occurrence.submittedAt ?? ""));
  }, [occurrences, templates]);
}

export function relativeTime(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 60000;
  if (diff < 1) return "agora";
  if (diff < 60) return `há ${Math.round(diff)} min`;
  if (diff < 60 * 24) return `há ${Math.round(diff / 60)} h`;
  return `há ${Math.round(diff / 1440)} d`;
}

export function formatDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "short" }).format(new Date(y, m - 1, d));
}

export function daysUntil(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1, d).getTime();
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  return Math.round((target - today) / 86400000);
}

export function whenLabel(iso: string) {
  const n = daysUntil(iso);
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n === -1) return "ontem";
  if (n > 1) return `em ${n} dias`;
  return `há ${-n} dias`;
}
