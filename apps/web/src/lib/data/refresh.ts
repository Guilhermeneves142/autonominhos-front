"use client";

import { useQueryClient, type QueryKey } from "@tanstack/react-query";

/** Chaves de cache da frente 3. Uma ação mexe em várias telas: aprovar muda fila, saldo, semana e XP. */
export const rewardKeys = {
  approvals: ["approvals"],
  help: ["help-requests"],
  points: ["points"],
  week: ["week"],
  progress: ["progress"],
  experiences: ["experiences"],
  redemptions: ["redemptions"],
} satisfies Record<string, QueryKey>;

/** Quanto tempo leva, no máximo, para um aparelho ver o que o outro fez. */
export const SYNC_MS = 30_000;

/** Recarrega tudo o que pontos e aprovações alcançam, inclusive avisos e tarefas de casa. */
export function useRewardsRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [...Object.values(rewardKeys), ["notifications"], ["homework"], ["family", "history"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}
