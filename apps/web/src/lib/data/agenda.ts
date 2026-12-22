"use client";

// Dados da agenda escolar. Mesma forma nas duas fontes: API (quando configurada) ou demo (@app/store).
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { addIsoDays, type Child, type IconName, type SchoolEvent } from "@app/domain";
import type { Schemas } from "@app/api";
import { ApiError, api, apiEnabled, unwrap } from "@/lib/api/client";
import { daysUntil, todayIso } from "@/lib/selectors";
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
type SyncResult = Schemas["SchoolEventSync"];

/** Máximo de dias que a API aceita por consulta (MAX_RANGE_DAYS no autonominhos-back). */
const WINDOW_DAYS = 62;
/** Seis janelas: pouco mais de um ano, o bastante para um ano letivo. */
const MAX_WINDOWS = 6;
/** Tarefas de casa se repetem todo dia: duas semanas bastam para comparar com a escola. */
export const HOMEWORK_DAYS = 14;

/** Último dia que a agenda alcança, abrindo todas as janelas. */
export const lastAgendaDay = () => addIsoDays(todayIso(), WINDOW_DAYS * MAX_WINDOWS - 1);
/** Quantas janelas abrir para o dia aparecer. */
export const windowsFor = (date: string) => Math.max(1, Math.floor(daysUntil(date) / WINDOW_DAYS) + 1);

export interface AgendaOptions {
  windows: number;
  showHomework: boolean;
  /** Compromisso que a tela precisa mostrar mesmo fora do período aberto (veio de um aviso). */
  focusId: string | null;
}

export interface AgendaData {
  children: AgendaChild[];
  events: SchoolEvent[];
  homework: Homework[];
  loading: boolean;
  error: string | null;
  syncing: boolean;
  /** Último dia mostrado. */
  until: string;
  canExtend: boolean;
  extending: boolean;
  /** `undefined` = não pedido ou carregando; `null` = não está mais na agenda. */
  focus: SchoolEvent | null | undefined;
  hasPlan: (event: SchoolEvent) => boolean;
  sync: () => void;
  add: (event: NewSchoolEvent) => Promise<boolean>;
  update: (id: string, patch: SchoolEventPatch) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  createStudyPlan: (event: SchoolEvent) => Promise<boolean>;
}

const count = (n: number, one: string, many: string) => (n ? [`${n} ${n === 1 ? one : many}`] : []);
const syncMessage = ({ created, updated, cancelled }: SyncResult) => {
  const parts = [...count(created, "novo", "novos"), ...count(updated, "atualizado", "atualizados"), ...count(cancelled, "cancelado", "cancelados")];
  return parts.length ? `FIAP School: ${parts.join(", ")}` : "Agenda já está em dia com a FIAP School";
};

function useDemoAgenda({ windows, showHomework, focusId }: AgendaOptions): AgendaData {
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

  const today = todayIso();
  const until = addIsoDays(today, windows * WINDOW_DAYS - 1);
  const homeworkUntil = addIsoDays(today, HOMEWORK_DAYS - 1);
  const homework = occurrences.flatMap((o) => {
    const t = templates.find((t) => t.id === o.templateId);
    if (!showHomework || !t || t.archived || o.status === "missed" || o.date < today || o.date > homeworkUntil) return [];
    return [{ id: o.id, childId: o.childId, date: o.date, time: t.time, title: t.title, icon: t.icon, done: o.status === "completed" }];
  });

  return {
    children,
    events: events.filter((e) => (e.date >= today && e.date <= until) || e.id === focusId),
    homework,
    loading: false,
    error: null,
    syncing,
    until,
    canExtend: windows < MAX_WINDOWS,
    extending: false,
    focus: focusId ? (events.find((e) => e.id === focusId) ?? null) : undefined,
    hasPlan: (event) => templates.some((t) => t.id === event.studyTaskId && !t.archived),
    sync: () => {
      setSyncing(true);
      setTimeout(() => {
        const result = sync();
        setSyncing(false);
        toast.success(syncMessage(result));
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
      return studyPlan(event.id);
    },
  };
}

const toEvent = (e: Schemas["SchoolEvent"]): SchoolEvent => ({
  ...e,
  subject: e.subject ?? undefined,
  time: e.time ?? undefined,
  studyTaskId: e.studyTaskId ?? undefined,
});

export function useApiChildren() {
  return useQuery({
    queryKey: ["children"],
    queryFn: async () => (await unwrap(api.GET("/children"))).items.map((c): AgendaChild => ({ ...c, avatar: c.avatar as IconName })),
    enabled: apiEnabled,
  });
}

/** Busca o período em janelas do tamanho que a API aceita, em paralelo. */
async function fetchEvents(from: string, to: string): Promise<SchoolEvent[]> {
  const starts: string[] = [];
  for (let start = from; start <= to; start = addIsoDays(start, WINDOW_DAYS)) starts.push(start);
  const pages = await Promise.all(
    starts.map((start) => {
      const end = addIsoDays(start, WINDOW_DAYS - 1);
      return unwrap(api.GET("/school-events", { params: { query: { from: start, to: end < to ? end : to } } }));
    }),
  );
  return pages.flatMap((page) => page.items).map(toEvent);
}

export function useApiSchoolEvents(from: string, to: string) {
  return useQuery({
    queryKey: ["school-events", from, to],
    queryFn: () => fetchEvents(from, to),
    enabled: apiEnabled,
    placeholderData: keepPreviousData, // abrir mais dias não apaga os que já estão na tela
  });
}

/** Um compromisso pelo id, ou `null` se ele saiu da agenda (ou o link é inválido). */
function useApiSchoolEvent(id: string | null) {
  return useQuery({
    queryKey: ["school-events", "one", id],
    queryFn: async () => {
      try {
        return toEvent(await unwrap(api.GET("/school-events/{id}", { params: { path: { id: id! } } })));
      } catch (error) {
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
        throw error;
      }
    },
    enabled: apiEnabled && id !== null,
  });
}

/** Tarefas de casa de todos os filhos no período (a API é uma rota por criança). */
export function useApiHomework(children: AgendaChild[], from: string, to: string, enabled = true) {
  return useQuery({
    queryKey: ["homework", from, to, children.map((c) => c.id)],
    queryFn: async () => {
      const agendas = await Promise.all(
        children.map((c) => unwrap(api.GET("/children/{childId}/agenda", { params: { path: { childId: c.id }, query: { from, to } } }))),
      );
      return agendas.flatMap((a) => a.items);
    },
    enabled: apiEnabled && enabled && children.length > 0,
  });
}

function useApiAgenda({ windows, showHomework, focusId }: AgendaOptions): AgendaData {
  const queryClient = useQueryClient();
  const today = todayIso();
  const until = addIsoDays(today, windows * WINDOW_DAYS - 1);

  const childrenQuery = useApiChildren();
  const children = childrenQuery.data ?? [];
  const eventsQuery = useApiSchoolEvents(today, until);
  const focusQuery = useApiSchoolEvent(focusId);
  const homeworkQuery = useApiHomework(children, today, addIsoDays(today, HOMEWORK_DAYS - 1), showHomework);

  const focus = focusId ? focusQuery.data : undefined;
  const listed = eventsQuery.data ?? [];
  const events = focus && !listed.some((e) => e.id === focus.id) ? [...listed, focus] : listed;

  const refresh = (...keys: string[]) => Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
  const onError = (error: Error) => toast.error(error.message);

  const syncMutation = useMutation({
    mutationFn: () => unwrap(api.POST("/school-events/sync")),
    onSuccess: async (result) => {
      toast.success(syncMessage(result));
      await refresh("school-events", "notifications", "homework");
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
    onSuccess: () => refresh("school-events", "notifications", "homework"),
    onError,
  });
  const removeMutation = useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/school-events/{id}", { params: { path: { id } } })),
    onSuccess: () => refresh("school-events", "notifications", "homework"),
    onError,
  });
  const planMutation = useMutation({
    mutationFn: (id: string) => unwrap(api.POST("/school-events/{id}/study-plan", { params: { path: { id } } })),
    onSuccess: () => refresh("school-events", "homework"),
    onError,
  });

  const succeeded = (promise: Promise<unknown>) => promise.then(() => true, () => false);

  return {
    children,
    events,
    homework: (showHomework ? (homeworkQuery.data ?? []) : [])
      .filter((o) => o.status !== "missed")
      // A API repete a tarefa em todos os dias pedidos; o plano de estudo só vale até a véspera.
      .filter((o) => !events.some((e) => e.studyTaskId === o.templateId && o.date >= e.date))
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
    error: (childrenQuery.error ?? eventsQuery.error ?? focusQuery.error ?? (showHomework ? homeworkQuery.error : null))?.message ?? null,
    syncing: syncMutation.isPending,
    until,
    canExtend: windows < MAX_WINDOWS,
    extending: eventsQuery.isPlaceholderData,
    focus,
    hasPlan: (event) => event.studyTaskId !== undefined,
    sync: () => syncMutation.mutate(),
    add: (event) => succeeded(addMutation.mutateAsync(event)),
    update: (id, patch) => succeeded(updateMutation.mutateAsync({ id, patch })),
    remove: (id) => succeeded(removeMutation.mutateAsync(id)),
    createStudyPlan: (event) => succeeded(planMutation.mutateAsync(event.id)),
  };
}

// A fonte é fixa em tempo de build, então a ordem dos hooks não muda entre renderizações.
export const useAgenda: (options: AgendaOptions) => AgendaData = apiEnabled ? useApiAgenda : useDemoAgenda;
