"use client";

// Família: filhos, responsáveis, aparelhos e histórico. Mesma forma nas duas fontes: API ou demo (@app/store).
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Child, Guardian } from "@app/domain";
import { api, apiEnabled, unwrap } from "@/lib/api/client";
import { useApp } from "@/lib/store";
import { ACCOUNT_KEY } from "./account";

export type ChildInput = Pick<Child, "name" | "birthYear" | "grade" | "avatar" | "color">;
export interface Device {
  id: string;
  childId: string;
  name: string;
}
export interface PairingCode {
  /** Vira o id do aparelho quando a criança usa o código. */
  id: string;
  childId: string;
  code: string;
  expiresAt: string;
}
export interface HistoryItem {
  id: string;
  who: string;
  summary: string;
  at: string;
}

export interface FamilyData {
  children: Child[];
  guardians: Guardian[];
  invites: { id: string; email: string }[];
  devices: Device[];
  history: { items: HistoryItem[]; loading: boolean; loadMore: (() => void) | null };
  error: string | null;
  /** Sem id, cadastra. Devolve se deu certo (o erro já aparece num aviso). */
  saveChild: (input: ChildInput, id?: string) => Promise<boolean>;
  removeChild: (id: string) => Promise<boolean>;
  /** Devolve o link do convite; na demo não há link. Nulo = não deu certo. */
  invite: (email: string) => Promise<{ link: string | null } | null>;
  cancelInvite: (id: string) => Promise<boolean>;
  startPairing: (childId: string) => Promise<PairingCode | null>;
  /** Enquanto o código está na tela, confere se o aparelho já entrou. */
  watchDevices: (watching: boolean) => void;
  unpair: (device: Device) => Promise<boolean>;
}

const CODE_MS = 10 * 60_000;

function useDemoFamily(): FamilyData {
  const s = useApp();
  return {
    children: s.children,
    guardians: s.guardians.filter((g) => g.status === "active"),
    invites: s.guardians.filter((g) => g.status === "invited"),
    devices: s.children.flatMap((c) => (c.pairedDevice ? [{ id: c.id, childId: c.id, name: c.pairedDevice }] : [])),
    history: {
      items: s.audit.slice(0, 15).map((a) => ({ id: a.id, who: s.guardians.find((g) => g.id === a.guardianId)?.name ?? "", summary: a.action, at: a.at })),
      loading: false,
      loadMore: null,
    },
    error: null,
    saveChild: async (input, id) => {
      if (id) s.updateChild(id, input);
      else s.addChild(input);
      return true;
    },
    removeChild: async (id) => {
      s.removeChild(id);
      return true;
    },
    invite: async (email) => {
      s.inviteGuardian(email);
      return { link: null };
    },
    cancelInvite: async (id) => {
      s.cancelInvite(id);
      return true;
    },
    startPairing: async (childId) => ({ id: "demo", childId, code: s.pairDevice(childId), expiresAt: new Date(Date.now() + CODE_MS).toISOString() }),
    watchDevices: () => {},
    unpair: async (device) => {
      s.unpairDevice(device.childId);
      return true;
    },
  };
}

function useApiFamily(): FamilyData {
  const queryClient = useQueryClient();
  const children = useApp((s) => s.children);
  const guardians = useApp((s) => s.guardians);
  const [watching, setWatching] = useState(false);

  const invites = useQuery({ queryKey: ["family", "invites"], queryFn: async () => (await unwrap(api.GET("/invites"))).items });
  const devices = useQuery({
    queryKey: ["family", "devices"],
    queryFn: async () =>
      (await unwrap(api.GET("/device-pairings"))).items.map((d): Device => ({ id: d.id, childId: d.childId, name: d.deviceName ?? "Aparelho sem nome" })),
    refetchInterval: watching ? 3_000 : false,
  });
  const history = useInfiniteQuery({
    queryKey: ["family", "history"],
    queryFn: ({ pageParam }) => unwrap(api.GET("/family/history", { params: { query: { cursor: pageParam, limit: 15 } } })),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 0, // outras telas também escrevem no histórico
  });

  // Quando o aparelho entra (ou a espera acaba), o histórico ganhou uma linha.
  useEffect(() => {
    if (!watching) return;
    return () => void queryClient.invalidateQueries({ queryKey: ["family", "history"] });
  }, [watching, queryClient]);

  // Toda ação daqui entra no histórico; as que mexem em pessoas também mudam a conta e as listas de filhos.
  const run = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSuccess: () =>
      Promise.all([["family"], ACCOUNT_KEY, ["children"], ["homework"], ["school-events"]].map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
    onError: (error: Error) => toast.error(error.message),
  });
  const attempt = async <T,>(action: () => Promise<T>): Promise<{ value: T } | null> => {
    try {
      return { value: (await run.mutateAsync(action)) as T };
    } catch {
      return null; // o aviso já foi mostrado em onError
    }
  };

  return {
    children,
    guardians,
    invites: invites.data ?? [],
    devices: devices.data ?? [],
    history: {
      items: (history.data?.pages ?? []).flatMap((p) => p.items.map((h) => ({ id: h.id, who: h.guardianName ?? "Autonominhos", summary: h.summary, at: h.createdAt }))),
      loading: history.isPending,
      loadMore: history.hasNextPage ? () => void history.fetchNextPage() : null,
    },
    error: (invites.error ?? devices.error ?? history.error)?.message ?? null,
    saveChild: async (input, id) =>
      (await attempt(() =>
        id ? unwrap(api.PATCH("/children/{id}", { params: { path: { id } }, body: input })) : unwrap(api.POST("/children", { body: input })),
      )) !== null,
    removeChild: async (id) => (await attempt(() => unwrap(api.DELETE("/children/{id}", { params: { path: { id } } })))) !== null,
    invite: async (email) => {
      const created = await attempt(() => unwrap(api.POST("/invites", { body: { email } })));
      // O token vai depois do "#": essa parte da URL não é enviada a nenhum servidor.
      return created && { link: `${window.location.origin}/invite#${created.value.token}` };
    },
    cancelInvite: async (id) => (await attempt(() => unwrap(api.DELETE("/invites/{id}", { params: { path: { id } } })))) !== null,
    startPairing: async (childId) => (await attempt(() => unwrap(api.POST("/device-pairings", { body: { childId } }))))?.value ?? null,
    watchDevices: setWatching,
    unpair: async (device) => (await attempt(() => unwrap(api.DELETE("/device-pairings/{id}", { params: { path: { id: device.id } } })))) !== null,
  };
}

// A fonte é fixa em tempo de build, então a ordem dos hooks não muda entre renderizações.
export const useFamily: () => FamilyData = apiEnabled ? useApiFamily : useDemoFamily;
