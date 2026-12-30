"use client";

// Conta de quem está usando este navegador: família, pessoas e preferências.
// A API é a fonte; o @app/store guarda uma cópia para a tela já abrir com o tema certo (ADR-0008)
// e para as telas que ainda não usam a API verem a família real.
import { useQuery } from "@tanstack/react-query";
import type { Account, Child, IconName, Preferences } from "@app/domain";
import type { Schemas } from "@app/api";
import { api, apiEnabled, sessionRole, unwrap } from "@/lib/api/client";
import { useApp } from "@/lib/store";

export const ACCOUNT_KEY = ["account"];
/** O aparelho da criança confere de tempos em tempos se ainda está pareado e se as preferências mudaram. */
const CHILD_REFRESH_MS = 30_000;

const toChild = (c: Schemas["Child"], familyId: string): Child => ({ ...c, familyId, avatar: c.avatar as IconName });
const toPreferences = (p: Schemas["Preferences"]) => p as Preferences;
const childPreferences = async (childId: string) =>
  toPreferences(await unwrap(api.GET("/children/{childId}/preferences", { params: { path: { childId } } })));

async function loadGuardianAccount(): Promise<{ account: Account; guardianId: string }> {
  const [me, family, mine] = await Promise.all([
    unwrap(api.GET("/auth/me")),
    unwrap(api.GET("/family")),
    unwrap(api.GET("/me/preferences")),
  ]);
  const kids = await Promise.all(family.children.map(async (c) => [c.id, await childPreferences(c.id)] as const));
  return {
    guardianId: me.id,
    account: {
      family: { id: family.id, name: family.name },
      guardians: family.guardians.map((g) => ({ ...g, familyId: family.id, avatar: g.name.charAt(0).toUpperCase(), status: "active" as const })),
      children: family.children.map((c) => toChild(c, family.id)),
      preferences: { [me.id]: toPreferences(mine), ...Object.fromEntries(kids) },
    },
  };
}

/** A criança só enxerga a si mesma: nada de irmãos nem responsáveis (ADR-0005). */
async function loadChildAccount(): Promise<Account> {
  const me = await unwrap(api.GET("/auth/me"));
  const [child, preferences] = await Promise.all([
    unwrap(api.GET("/children/{id}", { params: { path: { id: me.id } } })),
    childPreferences(me.id),
  ]);
  return {
    family: { id: me.familyId, name: "" },
    guardians: [],
    children: [toChild(child, me.familyId)],
    preferences: { [me.id]: preferences },
  };
}

export function useAccount() {
  const role = apiEnabled ? sessionRole() : null;
  return useQuery({
    queryKey: ACCOUNT_KEY,
    queryFn: async ({ signal }) => {
      const store = useApp.getState();
      if (role === "child") {
        const account = await loadChildAccount();
        if (signal.aborted) return account;
        store.connectAccount(account, null);
        store.setActiveChild(account.children[0].id);
        return account;
      }
      const { account, guardianId } = await loadGuardianAccount();
      // Uma edição em andamento cancela a busca: o que chegou aqui já está velho.
      if (!signal.aborted) store.connectAccount(account, guardianId);
      return account;
    },
    enabled: role !== null,
    refetchInterval: role === "child" ? CHILD_REFRESH_MS : false,
  });
}
