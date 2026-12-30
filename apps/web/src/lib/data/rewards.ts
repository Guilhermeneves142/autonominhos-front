"use client";

// Loja de experiências: a visão dos pais e a da criança. Mesma forma nas duas fontes: API ou demo (@app/store).
import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Experience, IconName } from "@app/domain";
import { newIdempotencyKey, type Schemas } from "@app/api";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { useBalance } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { rewardKeys, SYNC_MS, useRewardsRefresh } from "./refresh";

export type StoreItem = Omit<Experience, "familyId">;
export type ExperienceDraft = Pick<Experience, "title" | "icon" | "cost" | "description"> & { id?: string };
export interface RedemptionItem {
  id: string;
  childId: string;
  title: string;
  icon: IconName;
  status: "pending" | "fulfilled";
  at: string;
}

export interface RewardsData {
  active: StoreItem[];
  suggestions: StoreItem[];
  /** Trocas esperando a família combinar o dia. */
  pending: RedemptionItem[];
  loading: boolean;
  error: string | null;
  busy: boolean;
  /** Com id, altera; definir o custo de uma sugestão libera a ideia na loja. */
  save: (draft: ExperienceDraft) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  fulfill: (id: string) => Promise<boolean>;
}

export interface ShopData {
  points: number;
  items: StoreItem[];
  redemptions: RedemptionItem[];
  loadMoreRedemptions: (() => void) | null;
  loading: boolean;
  error: string | null;
  busy: boolean;
  /** `key` identifica a intenção de troca: tentar de novo com a mesma não gasta pontos em dobro. */
  redeem: (experienceId: string, key: string) => Promise<boolean>;
  suggest: (title: string, icon: IconName) => Promise<boolean>;
}

export const newRedemptionKey = newIdempotencyKey;

// ---------- demo ----------

function useDemoRedemptions(): RedemptionItem[] {
  const redemptions = useApp((s) => s.redemptions);
  const experiences = useApp((s) => s.experiences);
  return redemptions.map((r) => {
    const experience = experiences.find((e) => e.id === r.experienceId);
    return { id: r.id, childId: r.childId, title: experience?.title ?? "Experiência", icon: experience?.icon ?? "Star", status: r.status, at: r.at };
  });
}

function useDemoRewards(): RewardsData {
  const { experiences, upsertExperience, deleteExperience, fulfillRedemption } = useApp();
  const redemptions = useDemoRedemptions();
  return {
    active: experiences.filter((e) => e.status === "active"),
    suggestions: experiences.filter((e) => e.status === "suggested"),
    pending: redemptions.filter((r) => r.status === "pending"),
    loading: false,
    error: null,
    busy: false,
    save: async (draft) => {
      upsertExperience({ ...draft, status: "active" });
      return true;
    },
    remove: async (id) => {
      deleteExperience(id);
      return true;
    },
    fulfill: async (id) => {
      fulfillRedemption(id);
      return true;
    },
  };
}

function useDemoShop(childId: string): ShopData {
  const { experiences, redeem, suggestExperience } = useApp();
  const redemptions = useDemoRedemptions();
  return {
    points: useBalance(childId),
    items: experiences.filter((e) => e.status === "active").sort((a, b) => a.cost - b.cost),
    redemptions: redemptions.filter((r) => r.childId === childId),
    loadMoreRedemptions: null,
    loading: false,
    error: null,
    busy: false,
    redeem: async (experienceId) => redeem(experienceId, childId),
    suggest: async (title, icon) => {
      suggestExperience(childId, title, icon);
      return true;
    },
  };
}

// ---------- API ----------

const toItem = (e: Schemas["Experience"]): StoreItem => ({
  ...e,
  icon: e.icon as IconName,
  description: e.description ?? undefined,
  suggestedByChildId: e.suggestedByChildId ?? undefined,
});
const toRedemption = (r: Schemas["Redemption"]): RedemptionItem => ({
  id: r.id,
  childId: r.childId,
  title: r.experience.title,
  icon: r.experience.icon as IconName,
  status: r.status,
  at: r.createdAt,
});

function useExperiencesQuery() {
  return useQuery({
    queryKey: rewardKeys.experiences,
    queryFn: async () => (await unwrap(api.GET("/experiences"))).items.map(toItem),
    refetchInterval: SYNC_MS,
  });
}

function useRewardAction() {
  const refresh = useRewardsRefresh();
  const mutation = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSettled: refresh,
    onError: (error: Error) => toast.error(error.message),
  });
  return {
    busy: mutation.isPending,
    attempt: (action: () => Promise<unknown>) => mutation.mutateAsync(action).then(() => true, () => false),
  };
}

function useApiRewards(): RewardsData {
  const { busy, attempt } = useRewardAction();
  const experiences = useExperiencesQuery();
  const pending = useQuery({
    queryKey: [...rewardKeys.redemptions, "pending"],
    queryFn: async () => (await unwrap(api.GET("/redemptions", { params: { query: { status: "pending", limit: 100 } } }))).items.map(toRedemption),
    refetchInterval: SYNC_MS,
  });
  const items = experiences.data ?? [];
  return {
    active: items.filter((e) => e.status === "active"),
    suggestions: items.filter((e) => e.status === "suggested"),
    pending: pending.data ?? [],
    loading: experiences.isPending || pending.isPending,
    error: (experiences.error ?? pending.error)?.message ?? null,
    busy,
    save: ({ id, title, icon, cost, description }) => {
      const body = { title, icon, cost, description: description?.trim() || null };
      return attempt(() =>
        id ? unwrap(api.PATCH("/experiences/{id}", { params: { path: { id } }, body })) : unwrap(api.POST("/experiences", { body })),
      );
    },
    remove: (id) => attempt(() => unwrap(api.DELETE("/experiences/{id}", { params: { path: { id } } }))),
    fulfill: (id) => attempt(() => unwrap(api.POST("/redemptions/{id}/fulfill", { params: { path: { id } } }))),
  };
}

function useApiPointsQuery(childId: string) {
  return useQuery({
    queryKey: [...rewardKeys.points, childId],
    queryFn: async () => (await unwrap(api.GET("/children/{childId}/points", { params: { path: { childId } } }))).balance,
    refetchInterval: SYNC_MS,
  });
}

function useApiShop(childId: string): ShopData {
  const { busy, attempt } = useRewardAction();
  const points = useApiPointsQuery(childId);
  const experiences = useExperiencesQuery();
  const redemptions = useInfiniteQuery({
    queryKey: [...rewardKeys.redemptions, "child", childId],
    queryFn: ({ pageParam }) => unwrap(api.GET("/redemptions", { params: { query: { childId, cursor: pageParam } } })),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });
  return {
    points: points.data ?? 0,
    items: (experiences.data ?? []).filter((e) => e.status === "active"),
    redemptions: (redemptions.data?.pages ?? []).flatMap((p) => p.items.map(toRedemption)),
    loadMoreRedemptions: redemptions.hasNextPage ? () => void redemptions.fetchNextPage() : null,
    loading: points.isPending || experiences.isPending,
    error: (points.error ?? experiences.error ?? redemptions.error)?.message ?? null,
    busy,
    redeem: (experienceId, key) =>
      attempt(() =>
        unwrap(
          api.POST("/children/{childId}/redemptions", {
            params: { path: { childId }, header: { "Idempotency-Key": key } },
            body: { experienceId },
          }),
        ),
      ),
    suggest: (title, icon) =>
      attempt(() => unwrap(api.POST("/children/{childId}/experience-suggestions", { params: { path: { childId } }, body: { title, icon } }))),
  };
}

// A fonte é fixa em tempo de build, então a ordem dos hooks não muda entre renderizações.
export const useRewards: () => RewardsData = apiEnabled ? useApiRewards : useDemoRewards;
export const useShop: (childId: string) => ShopData = apiEnabled ? useApiShop : useDemoShop;
/** Saldo da criança; `null` enquanto carrega (0 pareceria que ela perdeu tudo). */
export const usePoints: (childId: string) => number | null = apiEnabled
  ? (childId) => useApiPointsQuery(childId).data ?? null
  : useBalance;
