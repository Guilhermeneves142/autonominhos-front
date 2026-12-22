"use client";

// Avisos do responsável. Mesma forma nas duas fontes: API (quando configurada) ou demo (@app/store).
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { addDays, isoDate, type AppNotification } from "@app/domain";
import type { Schemas } from "@app/api";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { daysUntil, todayIso, useApprovalQueue } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { useApiChildren, useApiHomework, useApiSchoolEvents } from "./agenda";

export type NotificationSettings = Schemas["NotificationPreferences"];
const DEFAULT_SETTINGS: NotificationSettings = { summary: true, help: true, school: true, submitted: false };

export interface NotificationsData {
  items: AppNotification[];
  loading: boolean;
  error: string | null;
  /** Sem id, marca todos. */
  markRead: (id?: string) => void;
  loadMore: (() => void) | null;
  settings: NotificationSettings;
  setSetting: (key: keyof NotificationSettings, value: boolean) => void;
  /** `help` é nulo enquanto os pedidos de ajuda não existirem na API. */
  digest: { done: number; pending: number; events: number; help: number | null };
}

function useDemoNotifications(): NotificationsData {
  const items = useApp((s) => s.notifications);
  const markRead = useApp((s) => s.markRead);
  const occurrences = useApp((s) => s.occurrences);
  const events = useApp((s) => s.schoolEvents);
  const helpRequests = useApp((s) => s.helpRequests);
  const queue = useApprovalQueue();
  const today = todayIso();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  return {
    items,
    loading: false,
    error: null,
    markRead,
    loadMore: null,
    settings,
    setSetting: (key, value) => setSettings((s) => ({ ...s, [key]: value })),
    digest: {
      done: occurrences.filter((o) => o.date === today && o.status === "completed").length,
      pending: queue.length,
      events: events.filter((e) => daysUntil(e.date) > 0 && daysUntil(e.date) <= 2).length,
      help: helpRequests.filter((h) => !h.acknowledgedBy).length,
    },
  };
}

function useApiNotifications(): NotificationsData {
  const queryClient = useQueryClient();
  const today = isoDate(new Date());

  const list = useInfiniteQuery({
    queryKey: ["notifications", "list"],
    queryFn: ({ pageParam }) => unwrap(api.GET("/notifications", { params: { query: { cursor: pageParam } } })),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
  const children = useApiChildren().data ?? [];
  const occurrences = useApiHomework(children, today, today).data ?? [];
  const events = useApiSchoolEvents(isoDate(addDays(new Date(), 1)), isoDate(addDays(new Date(), 2))).data ?? [];

  const mark = useMutation({
    mutationFn: (id?: string) =>
      id
        ? unwrap(api.POST("/notifications/{id}/read", { params: { path: { id } } }))
        : unwrap(api.POST("/notifications/read-all")),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    onError: (error: Error) => toast.error(error.message),
  });

  const settingsQuery = useQuery({
    queryKey: ["notifications", "settings"],
    queryFn: () => unwrap(api.GET("/notifications/preferences")),
  });
  // Atualização otimista (ADR-0007): o botão responde na hora e volta atrás se a API recusar.
  const saveSetting = useMutation({
    mutationFn: (patch: Partial<NotificationSettings>) => unwrap(api.PATCH("/notifications/preferences", { body: patch })),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: ["notifications", "settings"] });
      const previous = queryClient.getQueryData<NotificationSettings>(["notifications", "settings"]);
      queryClient.setQueryData<NotificationSettings>(["notifications", "settings"], (s) => (s ? { ...s, ...patch } : s));
      return { previous };
    },
    onError: (error, _patch, context) => {
      queryClient.setQueryData(["notifications", "settings"], context?.previous);
      toast.error(error.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["notifications", "settings"] }),
  });

  const items: AppNotification[] = (list.data?.pages ?? []).flatMap((page) =>
    page.items.map((n) => ({ ...n, childId: n.childId ?? undefined, refId: n.refId ?? undefined })),
  );

  return {
    items,
    loading: list.isPending,
    error: list.error?.message ?? null,
    markRead: (id) => {
      if (id && items.find((n) => n.id === id)?.read) return;
      mark.mutate(id);
    },
    loadMore: list.hasNextPage ? () => void list.fetchNextPage() : null,
    settings: settingsQuery.data ?? DEFAULT_SETTINGS,
    setSetting: (key, value) => saveSetting.mutate({ [key]: value }),
    digest: {
      done: occurrences.filter((o) => o.status === "completed").length,
      pending: occurrences.filter((o) => o.status === "submitted").length,
      events: events.length,
      help: null,
    },
  };
}

function useDemoUnread() {
  return useApp((s) => s.notifications.filter((n) => !n.read).length + s.helpRequests.filter((h) => !h.acknowledgedBy).length);
}

function useApiUnread() {
  const query = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: async () => (await unwrap(api.GET("/notifications/unread-count"))).count,
    refetchInterval: 60_000,
  });
  return query.data ?? 0;
}

// A fonte é fixa em tempo de build, então a ordem dos hooks não muda entre renderizações.
export const useNotifications: () => NotificationsData = apiEnabled ? useApiNotifications : useDemoNotifications;
export const useUnreadCount: () => number = apiEnabled ? useApiUnread : useDemoUnread;
