"use client";

// Dados da agenda escolar. Mesma forma nas duas fontes: API (quando configurada) ou demo (@app/store).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { addDays, isoDate, type Child, type IconName, type SchoolEvent } from "@app/domain";
import type { Schemas } from "@app/api";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { useApp } from "@/lib/store";

export type AgendaChild = Pick<Child, "id" | "name" | "avatar" | "color">;
export type NewSchoolEvent = Omit<SchoolEvent, "id" | "source">;
export type SchoolEventPatch = Partial<Omit<NewSchoolEvent, "childId">>;
export interface Homework {
  id: string;
  childId: string;
  date: string;
  time: string;
  title: string;
  icon: IconName;
  done: boolean;
}

export interface AgendaData {
  children: AgendaChild[];
  events: SchoolEvent[];
  homework: Homework[];
  loading: boolean;
  error: string | null;
  syncing: boolean;
  canPlan: boolean;
  hasPlan: (event: SchoolEvent) => boolean;
  sync: () => void;
  add: (event: NewSchoolEvent) => Promise<boolean>;
  update: (id: string, patch: SchoolEventPatch) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  createStudyPlan: (event: SchoolEvent) => Promise<boolean>;
}

export const AGENDA_DAYS = 14;

const planTitle = (event: SchoolEvent) => `Estudar: ${event.title}`;
const syncMessage = (created: number) =>
  created ? `${created} novo(s) compromisso(s) da FIAP School` : "Agenda já está em dia com a FIAP School";

function useDemoAgenda(): AgendaData {
  const children = useApp((s) => s.children);
  const events = useApp((s) => s.schoolEvents);
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  const sync = useApp((s) => s.syncFiapSchool);
  const addEvent = useApp((s) => s.addSchoolEvent);
  const studyPlan = useApp((s) => s.createStudyPlan);
  const updateEvent = useApp((s) => s.updateSchoolEvent);
  const removeEvent = useApp((s) => s.removeSchoolEvent);
  const [syncing, setSyncing] = useState(false);

  const homework = occurrences.flatMap((o) => {
    const t = templates.find((t) => t.id === o.templateId);
    if (!t || t.archived || o.status === "missed") return [];
    return [{ id: o.id, childId: o.childId, date: o.date, time: t.time, title: t.title, icon: t.icon, done: o.status === "completed" }];
  });

  return {
    children,
    events,
    homework,
    loading: false,
    error: null,
    syncing,
    canPlan: true,
    hasPlan: (event) => templates.some((t) => t.title === planTitle(event) && !t.archived),
    sync: () => {
      setSyncing(true);
      setTimeout(() => {
        const created = sync();
        setSyncing(false);
        toast.success(syncMessage(created));
      }, 900);
    },
    add: async (event) => {
      addEvent({ ...event, source: "manual" });
      return true;
    },
    update: async (id, patch) => {
      updateEvent(id, patch);
      return true;
    },
    remove: async (id) => {
      removeEvent(id);
      return true;
    },
    createStudyPlan: async (event) => {
      studyPlan(event.id);
      return true;
    },
  };
}

const toEvent = (e: Schemas["SchoolEvent"]): SchoolEvent => ({ ...e, subject: e.subject ?? undefined, time: e.time ?? undefined });

export function useApiChildren() {
  return useQuery({
    queryKey: ["children"],
    queryFn: async () => (await unwrap(api.GET("/children"))).items.map((c): AgendaChild => ({ ...c, avatar: c.avatar as IconName })),
    enabled: apiEnabled,
  });
}

export function useApiSchoolEvents(from: string, to: string) {
  return useQuery({
    queryKey: ["school-events", from, to],
    queryFn: async () => (await unwrap(api.GET("/school-events", { params: { query: { from, to } } }))).items.map(toEvent),
    enabled: apiEnabled,
  });
}

/** Tarefas de casa de todos os filhos no período (a API é uma rota por criança). */
export function useApiHomework(children: AgendaChild[], from: string, to: string) {
  return useQuery({
    queryKey: ["homework", from, to, children.map((c) => c.id)],
    queryFn: async () => {
      const agendas = await Promise.all(
        children.map((c) => unwrap(api.GET("/children/{childId}/agenda", { params: { path: { childId: c.id }, query: { from, to } } }))),
      );
      return agendas.flatMap((a) => a.items);
    },
    enabled: apiEnabled && children.length > 0,
  });
}

function useApiAgenda(): AgendaData {
  const queryClient = useQueryClient();
  const from = isoDate(new Date());
  const to = isoDate(addDays(new Date(), AGENDA_DAYS - 1));

  const childrenQuery = useApiChildren();
  const children = childrenQuery.data ?? [];
  const eventsQuery = useApiSchoolEvents(from, to);
  const homeworkQuery = useApiHomework(children, from, to);
  const tasksQuery = useQuery({ queryKey: ["tasks"], queryFn: async () => (await unwrap(api.GET("/tasks"))).items });
  const tasks = tasksQuery.data ?? [];
  // O plano de estudo entra na mesma habilidade das outras tarefas de estudo da família.
  const studySkillId = tasks.find((t) => t.category === "study")?.skillId;

  const refresh = (...keys: string[]) => Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
  const onError = (error: Error) => toast.error(error.message);

  const syncMutation = useMutation({
    mutationFn: () => unwrap(api.POST("/school-events/sync")),
    onSuccess: async ({ created }) => {
      toast.success(syncMessage(created));
      await refresh("school-events", "notifications");
    },
    onError,
  });
  const addMutation = useMutation({
    mutationFn: (e: NewSchoolEvent) =>
      unwrap(
        api.POST("/school-events", {
          body: { childId: e.childId, kind: e.kind, title: e.title, subject: e.subject || null, date: e.date, time: e.time || null },
        }),
      ),
    onSuccess: () => refresh("school-events", "notifications"),
    onError,
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: SchoolEventPatch }) =>
      unwrap(
        api.PATCH("/school-events/{id}", {
          params: { path: { id } },
          body: { ...patch, subject: patch.subject === undefined ? undefined : patch.subject || null, time: patch.time === undefined ? undefined : patch.time || null },
        }),
      ),
    onSuccess: () => refresh("school-events", "notifications"),
    onError,
  });
  const removeMutation = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/school-events/{id}", { params: { path: { id } } })),
    onSuccess: () => refresh("school-events", "notifications"),
    onError,
  });
  const planMutation = useMutation({
    mutationFn: (e: SchoolEvent) =>
      unwrap(
        api.POST("/tasks", {
          body: {
            title: planTitle(e).slice(0, 80),
            icon: "Brain",
            category: "study",
            steps: [{ label: "Ler o resumo da matéria" }, { label: "Fazer 5 exercícios" }, { label: "Explicar para alguém em voz alta" }],
            weekdays: [0, 1, 2, 3, 4, 5, 6],
            period: "afternoon",
            time: "17:30",
            estimatedMinutes: 20,
            confirmationLevel: "auto",
            points: 15,
            skillId: studySkillId!,
            childIds: [e.childId],
          },
        }),
      ),
    onSuccess: () => refresh("tasks", "homework"),
    onError,
  });

  const succeeded = (promise: Promise<unknown>) => promise.then(() => true, () => false);

  return {
    children,
    events: eventsQuery.data ?? [],
    homework: (homeworkQuery.data ?? [])
      .filter((o) => o.status !== "missed")
      .map((o) => ({
        id: o.id,
        childId: o.childId,
        date: o.date,
        time: o.task.time,
        title: o.task.title,
        icon: o.task.icon as IconName,
        done: o.status === "completed",
      })),
    loading: childrenQuery.isPending || eventsQuery.isPending,
    error: (childrenQuery.error ?? eventsQuery.error)?.message ?? null,
    syncing: syncMutation.isPending,
    canPlan: studySkillId !== undefined,
    hasPlan: (event) => tasks.some((t) => t.title === planTitle(event).slice(0, 80) && !t.archived),
    sync: () => syncMutation.mutate(),
    add: (event) => succeeded(addMutation.mutateAsync(event)),
    update: (id, patch) => succeeded(updateMutation.mutateAsync({ id, patch })),
    remove: (id) => succeeded(removeMutation.mutateAsync(id)),
    createStudyPlan: (event) => succeeded(planMutation.mutateAsync(event)),
  };
}

// A fonte é fixa em tempo de build, então a ordem dos hooks não muda entre renderizações.
export const useAgenda: () => AgendaData = apiEnabled ? useApiAgenda : useDemoAgenda;
