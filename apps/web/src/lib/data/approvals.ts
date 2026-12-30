"use client";

// Fila de confirmação e pedidos de ajuda. Mesma forma nas duas fontes: API ou demo (@app/store).
import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";
import type { ConfirmationLevel, IconName } from "@app/domain";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { useApprovalQueue, useTemplatesById } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { rewardKeys, SYNC_MS, useRewardsRefresh } from "./refresh";

export interface QueueItem {
  id: string;
  childId: string;
  title: string;
  icon: IconName;
  points: number;
  confirmationLevel: ConfirmationLevel;
  stepsDone: number;
  stepsTotal: number;
  hasPhoto: boolean;
  submittedAt: string;
}
export interface Decision {
  id: string;
  guardianName: string;
  childName: string;
  taskTitle: string;
  decision: "approved" | "try_again";
  note?: string;
  at: string;
}

export interface ApprovalsData {
  queue: QueueItem[];
  loading: boolean;
  error: string | null;
  busy: boolean;
  history: { items: Decision[]; loading: boolean; error: string | null; loadMore: (() => void) | null };
  /** Devolvem se deu certo (o erro já aparece num aviso). */
  approve: (ids: string[]) => Promise<boolean>;
  sendBack: (id: string, note: string) => Promise<boolean>;
}

function useDemoApprovals(): ApprovalsData {
  const queue = useApprovalQueue();
  const { approvals, occurrences, children, guardians, approve, sendBack } = useApp();
  const templates = useTemplatesById();
  const items = useMemo(
    () =>
      [...approvals]
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 30)
        .map((a): Decision => {
          const o = occurrences.find((x) => x.id === a.occurrenceId);
          return {
            id: a.id,
            guardianName: guardians.find((g) => g.id === a.guardianId)?.name ?? "",
            childName: children.find((c) => c.id === o?.childId)?.name ?? "",
            taskTitle: templates.get(o?.templateId ?? "")?.title ?? "",
            decision: a.decision,
            note: a.note,
            at: a.at,
          };
        }),
    [approvals, occurrences, children, guardians, templates],
  );
  return {
    queue: queue.map(({ occurrence: o, template: t }) => ({
      id: o.id,
      childId: o.childId,
      title: t.title,
      icon: t.icon,
      points: t.points,
      confirmationLevel: t.confirmationLevel,
      stepsDone: o.completedSteps.length,
      stepsTotal: t.steps.length,
      hasPhoto: Boolean(o.evidence),
      submittedAt: o.submittedAt ?? o.date,
    })),
    loading: false,
    error: null,
    busy: false,
    history: { items, loading: false, error: null, loadMore: null },
    approve: async (ids) => {
      approve(ids);
      return true;
    },
    sendBack: async (id, note) => {
      sendBack(id, note);
      return true;
    },
  };
}

function usePendingQuery() {
  return useQuery({
    queryKey: [...rewardKeys.approvals, "pending"],
    queryFn: async () => (await unwrap(api.GET("/approvals/pending"))).items,
    refetchInterval: SYNC_MS,
  });
}

/** O máximo que a API aprova por chamada (MAX_BATCH no autonominhos-back). */
const MAX_BATCH = 50;

function useApiApprovals(): ApprovalsData {
  const refresh = useRewardsRefresh();
  const pending = usePendingQuery();
  const history = useInfiniteQuery({
    queryKey: [...rewardKeys.approvals, "history"],
    queryFn: ({ pageParam }) => unwrap(api.GET("/approvals", { params: { query: { cursor: pageParam } } })),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
  // Recarrega também quando dá errado: em geral é porque outro responsável já respondeu.
  const mutation = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSettled: refresh,
    onError: (error: Error) => toast.error(error.message),
  });
  const attempt = (action: () => Promise<unknown>) => mutation.mutateAsync(action).then(() => true, () => false);

  return {
    queue: (pending.data ?? []).map((o) => ({
      id: o.id,
      childId: o.childId,
      title: o.task.title,
      icon: o.task.icon as IconName,
      points: o.task.points,
      confirmationLevel: o.task.confirmationLevel,
      stepsDone: o.completedSteps.length,
      stepsTotal: o.task.steps.length,
      hasPhoto: o.evidencePath !== null,
      submittedAt: o.submittedAt ?? o.date,
    })),
    loading: pending.isPending,
    error: pending.error?.message ?? null,
    busy: mutation.isPending,
    history: {
      items: (history.data?.pages ?? []).flatMap((p) => p.items.map((h) => ({ ...h, note: h.note ?? undefined, at: h.createdAt }))),
      loading: history.isPending,
      error: history.error?.message ?? null,
      loadMore: history.hasNextPage ? () => void history.fetchNextPage() : null,
    },
    approve: (ids) =>
      attempt(async () => {
        for (let i = 0; i < ids.length; i += MAX_BATCH) {
          await unwrap(api.POST("/approvals", { body: { occurrenceIds: ids.slice(i, i + MAX_BATCH) } }));
        }
      }),
    sendBack: (id, note) => attempt(() => unwrap(api.POST("/occurrences/{id}/send-back", { params: { path: { id } }, body: { note } }))),
  };
}

const useDemoPendingCount = () => useApprovalQueue().length;
const useApiPendingCount = () => usePendingQuery().data?.length ?? 0;

// ---------- Pedidos de ajuda (C07) ----------

export interface OpenHelp {
  id: string;
  childId: string;
  taskTitle: string;
  at: string;
}
export interface HelpData {
  items: OpenHelp[];
  /** "Estou indo". */
  acknowledge: (id: string) => Promise<boolean>;
}

function useDemoHelp(): HelpData {
  const { helpRequests, occurrences, acknowledgeHelp } = useApp();
  const templates = useTemplatesById();
  return {
    items: helpRequests
      .filter((h) => !h.acknowledgedBy)
      .map((h) => {
        const occurrence = occurrences.find((o) => o.id === h.occurrenceId);
        return { id: h.id, childId: h.childId, taskTitle: templates.get(occurrence?.templateId ?? "")?.title ?? "", at: h.at };
      }),
    acknowledge: async (id) => {
      acknowledgeHelp(id);
      return true;
    },
  };
}

function useApiHelp(): HelpData {
  const refresh = useRewardsRefresh();
  const query = useQuery({
    queryKey: [...rewardKeys.help, "open"],
    queryFn: async () => (await unwrap(api.GET("/help-requests", { params: { query: { open: "true", limit: 100 } } }))).items,
    refetchInterval: SYNC_MS,
  });
  const mutation = useMutation({
    mutationFn: (id: string) => unwrap(api.POST("/help-requests/{id}/acknowledge", { params: { path: { id } } })),
    onSettled: refresh,
    onError: (error: Error) => toast.error(error.message),
  });
  return {
    items: (query.data ?? []).map((h) => ({ id: h.id, childId: h.childId, taskTitle: h.taskTitle, at: h.createdAt })),
    acknowledge: (id) => mutation.mutateAsync(id).then(() => true, () => false),
  };
}

// A fonte é fixa em tempo de build, então a ordem dos hooks não muda entre renderizações.
export const useApprovals: () => ApprovalsData = apiEnabled ? useApiApprovals : useDemoApprovals;
export const usePendingCount: () => number = apiEnabled ? useApiPendingCount : useDemoPendingCount;
export const useOpenHelp: () => HelpData = apiEnabled ? useApiHelp : useDemoHelp;
