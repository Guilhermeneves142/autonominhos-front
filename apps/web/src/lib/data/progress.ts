"use client";

// Painel da semana (P01) e progresso (C05). Mesma forma nas duas fontes: API ou demo (@app/store).
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { masteryFor, type AchievementCode, type IconName, type Skill } from "@app/domain";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { useSkills, useWeekStats } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { rewardKeys, SYNC_MS } from "./refresh";

export interface Week {
  done: number;
  waiting: number;
  pending: number;
  byDay: { date: string; label: string; done: number; waiting: number; pending: number; total: number }[];
  /** Habilidades praticadas na semana, da mais para a menos. */
  skills: { skill: Pick<Skill, "id" | "name" | "icon">; done: number }[];
  /** Onde a criança mais precisou de apoio. Só para os responsáveis. */
  needsSupport: { templateId: string; title: string; icon: IconName; helpRequests: number; retries: number }[];
}
export interface Progress {
  skills: { skill: Skill; xp: number; mastery: ReturnType<typeof masteryFor> }[];
  achievements: { code: AchievementCode; earned: boolean }[];
}
export interface Loaded<T> {
  data: T | undefined;
  error: string | null;
}

const MAX_NEEDS_SUPPORT = 3;

// ---------- demo ----------

function useDemoWeek(childId: string): Loaded<Week> {
  const stats = useWeekStats(childId);
  const { occurrences, templates, skills, approvals, helpRequests } = useApp();
  const data = useMemo((): Week => {
    const days = new Set(stats.byDay.map((d) => d.date));
    const week = occurrences.filter((o) => o.childId === childId && days.has(o.date));
    const template = new Map(templates.map((t) => [t.id, t]));
    const support = new Map<string, Week["needsSupport"][number]>();
    for (const o of week) {
      const t = template.get(o.templateId);
      const asked = helpRequests.filter((h) => h.occurrenceId === o.id).length;
      const retries = approvals.filter((a) => a.occurrenceId === o.id && a.decision === "try_again").length;
      if (!t || asked + retries === 0) continue;
      const entry = support.get(t.id) ?? { templateId: t.id, title: t.title, icon: t.icon, helpRequests: 0, retries: 0 };
      support.set(t.id, { ...entry, helpRequests: entry.helpRequests + asked, retries: entry.retries + retries });
    }
    return {
      ...stats,
      skills: skills
        .map((skill) => ({ skill, done: week.filter((o) => o.status === "completed" && template.get(o.templateId)?.skillId === skill.id).length }))
        .filter((s) => s.done > 0)
        .sort((a, b) => b.done - a.done),
      needsSupport: [...support.values()]
        .sort((a, b) => b.helpRequests + b.retries - (a.helpRequests + a.retries))
        .slice(0, MAX_NEEDS_SUPPORT),
    };
  }, [stats, occurrences, templates, skills, approvals, helpRequests, childId]);
  return { data, error: null };
}

function useDemoProgress(childId: string): Loaded<Progress> {
  const skills = useSkills(childId);
  const week = useWeekStats(childId);
  const asked = useApp((s) => s.helpRequests.some((h) => h.childId === childId));
  const redeemed = useApp((s) => s.redemptions.some((r) => r.childId === childId));
  const best = Math.max(0, ...skills.map((s) => s.mastery.index));
  return {
    data: {
      skills,
      achievements: [
        { code: "first_task", earned: skills.some((s) => s.xp > 0) },
        { code: "ten_in_a_week", earned: week.done >= 10 },
        { code: "self_reliant", earned: best >= 2 },
        { code: "asked_for_help", earned: asked },
        { code: "first_experience", earned: redeemed },
        { code: "teaches_others", earned: best >= 3 },
      ],
    },
    error: null,
  };
}

// ---------- API ----------

/** "seg", "ter"… de uma data civil, sem passar pelo fuso do aparelho. */
const weekdayLabel = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)).replace(".", "");

function useApiWeek(childId: string): Loaded<Week> {
  const query = useQuery({
    queryKey: [...rewardKeys.week, childId],
    queryFn: async (): Promise<Week> => {
      const week = await unwrap(api.GET("/children/{childId}/week", { params: { path: { childId } } }));
      return {
        ...week,
        byDay: week.byDay.map((d) => ({ ...d, label: weekdayLabel(d.date) })),
        skills: week.skills.map((s) => ({ ...s, skill: { ...s.skill, icon: s.skill.icon as IconName } })),
        needsSupport: week.needsSupport.map((n) => ({ ...n, icon: n.icon as IconName })),
      };
    },
    refetchInterval: SYNC_MS,
  });
  return { data: query.data, error: query.error?.message ?? null };
}

function useApiProgress(childId: string): Loaded<Progress> {
  const query = useQuery({
    queryKey: [...rewardKeys.progress, childId],
    queryFn: async (): Promise<Progress> => {
      const progress = await unwrap(api.GET("/children/{childId}/progress", { params: { path: { childId } } }));
      return {
        achievements: progress.achievements,
        skills: progress.skills.map(({ skill, xp }) => ({ skill: { ...skill, icon: skill.icon as IconName }, xp, mastery: masteryFor(xp) })),
      };
    },
    refetchInterval: SYNC_MS,
  });
  return { data: query.data, error: query.error?.message ?? null };
}

// A fonte é fixa em tempo de build, então a ordem dos hooks não muda entre renderizações.
export const useWeek: (childId: string) => Loaded<Week> = apiEnabled ? useApiWeek : useDemoWeek;
export const useProgress: (childId: string) => Loaded<Progress> = apiEnabled ? useApiProgress : useDemoProgress;
