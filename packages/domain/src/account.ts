import { createSeed, type AppData } from "./mocks";
import type { Child, Family, Guardian, ID, Preferences } from "./types";

/** O que a API já sabe da conta: família, pessoas e preferências. */
export interface Account {
  family: Family;
  guardians: Guardian[];
  children: Child[];
  /** Por guardianId ou childId. */
  preferences: Record<ID, Preferences>;
}

/**
 * Coloca a conta real no estado local. Tarefas, pontos e recompensas ainda não vêm da API:
 * - na família de exemplo (seed do back), as crianças reais herdam os dados de demonstração;
 * - em qualquer outra família, essas telas começam vazias.
 * Quando os módulos 2 e 3 ligarem as telas à API, esta ponte sai.
 */
export function adoptAccount(current: AppData, account: Account, today: Date = new Date()): AppData {
  const base = current.family.id === account.family.id ? current : startingData(account, today);
  return { ...pruneToChildren(base, new Set(account.children.map((c) => c.id))), ...account };
}

function startingData(account: Account, today: Date): AppData {
  const seed = createSeed(today);
  const ids = new Map<ID, ID>();
  for (const demo of seed.children) {
    const real = account.children.find((c) => c.name === demo.name && c.grade === demo.grade && c.color === demo.color);
    if (real) ids.set(demo.id, real.id);
  }
  if (ids.size === 0) {
    return {
      ...seed,
      choiceGroups: [],
      templates: [],
      occurrences: [],
      approvals: [],
      points: [],
      experiences: [],
      redemptions: [],
      helpRequests: [],
      schoolEvents: [],
      notifications: [],
      audit: [],
      skillXpBase: {},
    };
  }
  ids.set(seed.family.id, account.family.id);
  for (const demo of seed.guardians) {
    const real = account.guardians.find((g) => g.email === demo.email);
    if (real) ids.set(demo.id, real.id);
  }
  return replaceIds(seed, ids);
}

/** Troca os ids em qualquer profundidade, em valores e em chaves. */
function replaceIds<T>(value: T, ids: Map<ID, ID>): T {
  if (typeof value === "string") return (ids.get(value) ?? value) as T;
  if (Array.isArray(value)) return value.map((v) => replaceIds(v, ids)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [ids.get(k) ?? k, replaceIds(v, ids)])) as T;
  }
  return value;
}

/** Remove o que ficou de crianças que não estão mais na família. */
export function pruneToChildren(data: AppData, childIds: Set<ID>): AppData {
  const kept = <T extends { childId: ID }>(rows: T[]) => rows.filter((r) => childIds.has(r.childId));
  const occurrences = kept(data.occurrences);
  const occurrenceIds = new Set(occurrences.map((o) => o.id));
  return {
    ...data,
    occurrences,
    templates: data.templates
      .map((t) => ({ ...t, childIds: t.childIds.filter((id) => childIds.has(id)) }))
      .filter((t) => t.childIds.length > 0),
    approvals: data.approvals.filter((a) => occurrenceIds.has(a.occurrenceId)),
    points: kept(data.points),
    redemptions: kept(data.redemptions),
    helpRequests: kept(data.helpRequests),
    schoolEvents: kept(data.schoolEvents),
    experiences: data.experiences.filter((e) => !e.suggestedByChildId || childIds.has(e.suggestedByChildId)),
    notifications: data.notifications.filter((n) => !n.childId || childIds.has(n.childId)),
  };
}
