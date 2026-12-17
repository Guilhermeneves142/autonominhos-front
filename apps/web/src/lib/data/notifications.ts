"use client";

// Avisos do responsável. Mesma forma nas duas fontes: API (quando configurada) ou demo (@app/store).
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { addDays, isoDate, type AppNotification } from "@app/domain";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { daysUntil, todayIso, useApprovalQueue } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { useApiChildren, useApiHomework, useApiSchoolEvents } from "./agenda";

export interface NotificationsData {
  items: AppNotification[];
  loading: boolean;
  error: string | null;
  /** Sem id, marca todos. */
  markRead: (id?: string) => void;
  loadMore: (() => void) | null;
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

  return {
    items,
    loading: false,
    error: null,
    markRead,
    loadMore: null,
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

  const items: AppNotification[] = (list.data?.pages ?? []).flatMap((page) =>
    page.items.map((n) => ({ ...n, childId: n.childId ?? undefined })),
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
