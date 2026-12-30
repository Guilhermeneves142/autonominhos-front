"use client";

// Preferências de acessibilidade (A01–A05): mudam na tela na hora e são salvas na API.
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DEFAULT_PREFERENCES, type Preferences } from "@app/domain";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { useApp } from "@/lib/store";
import { ACCOUNT_KEY } from "./account";

export type SaveStatus = "idle" | "saving" | "saved" | "error";
type Change = { ownerId: string; patch: Partial<Preferences> };

export const savePreferences = (guardianId: string, { ownerId, patch }: Change) =>
  ownerId === guardianId
    ? unwrap(api.PATCH("/me/preferences", { body: patch }))
    : unwrap(api.PATCH("/children/{childId}/preferences", { params: { path: { childId: ownerId } }, body: patch }));

const MUTATION_KEY = ["save-preferences"];

export function usePreferenceEditor(): { save: (ownerId: string, patch: Partial<Preferences>) => void; status: SaveStatus } {
  const queryClient = useQueryClient();
  const apply = useApp((s) => s.setPreferences);
  const mutation = useMutation({
    mutationKey: MUTATION_KEY,
    // Uma de cada vez, na ordem dos toques: a última escolha é a que fica.
    scope: { id: MUTATION_KEY[0] },
    mutationFn: (change: Change) => savePreferences(useApp.getState().currentGuardianId, change),
    onMutate: async ({ ownerId, patch }) => {
      const current = useApp.getState().preferences[ownerId] ?? DEFAULT_PREFERENCES;
      const previous = Object.fromEntries(Object.keys(patch).map((k) => [k, current[k as keyof Preferences]])) as Partial<Preferences>;
      apply(ownerId, patch);
      await queryClient.cancelQueries({ queryKey: ACCOUNT_KEY });
      return { previous };
    },
    onError: (error, { ownerId }, context) => {
      if (context) apply(ownerId, context.previous);
      toast.error(error.message);
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: MUTATION_KEY }) === 1) void queryClient.invalidateQueries({ queryKey: ACCOUNT_KEY });
    },
  });

  if (!apiEnabled) return { save: apply, status: "saved" };
  return {
    save: (ownerId, patch) => mutation.mutate({ ownerId, patch }),
    status: mutation.isPending ? "saving" : mutation.isError ? "error" : mutation.isSuccess ? "saved" : "idle",
  };
}
