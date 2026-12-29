import { describe, expect, it } from "vitest";
import { adoptAccount, createSeed, DEFAULT_PREFERENCES, type Account, type Child } from "./index";

// Quinta-feira: a semana de exemplo já tem tarefas aprovadas.
const today = new Date(2026, 11, 31);
const seed = createSeed(today);
const child = (id: string, patch: Partial<Child> = {}): Child => ({ id, familyId: "real", name: "Nina", birthYear: 2018, grade: "3º ano", avatar: "Cat", color: "#ffc93c", ...patch });
const account = (children: Child[], id = "real"): Account => ({
  family: { id, name: "Família Real" },
  guardians: [{ id: "g-real", familyId: id, name: "Marina", email: "marina@exemplo.com", avatar: "M", status: "active" }],
  children,
  preferences: { "g-real": DEFAULT_PREFERENCES },
});

describe("conta real no estado local", () => {
  it("família nova começa sem tarefas, pontos nem recompensas de exemplo", () => {
    const data = adoptAccount(seed, account([child("c-nina")]), today);
    expect(data.family.name).toBe("Família Real");
    expect(data.children.map((c) => c.id)).toEqual(["c-nina"]);
    expect([data.templates, data.occurrences, data.points, data.experiences, data.notifications]).toEqual([[], [], [], [], []]);
    expect(data.skills.length).toBeGreaterThan(0);
  });

  it("família de exemplo herda os dados de demonstração com os ids reais", () => {
    const kids = seed.children.map((c) => ({ ...c, id: `real-${c.id}` }));
    const data = adoptAccount(seed, account(kids), today);
    expect(data.occurrences).toHaveLength(seed.occurrences.length);
    expect(data.occurrences.every((o) => o.childId.startsWith("real-"))).toBe(true);
    expect(data.skillXpBase["real-c_lia"]).toEqual(seed.skillXpBase.c_lia);
    expect(data.approvals.some((a) => a.guardianId === "g-real")).toBe(true);
  });

  it("sincronizar de novo mantém o que foi criado nesta família", () => {
    const first = adoptAccount(seed, account([child("c-nina")]), today);
    const task = { ...seed.templates[0], id: "t-nova", childIds: ["c-nina"] };
    const data = adoptAccount({ ...first, templates: [task] }, account([child("c-nina", { name: "Nininha" })]), today);
    expect(data.templates).toEqual([task]);
    expect(data.children[0].name).toBe("Nininha");
  });

  it("criança removida leva junto tarefas, pontos e pedidos de ajuda", () => {
    const [lia, theo, bia] = seed.children;
    const data = adoptAccount(seed, account([lia, theo], seed.family.id), today);
    const rows = [...data.occurrences, ...data.points, ...data.redemptions, ...data.helpRequests, ...data.schoolEvents];
    expect(rows.some((r) => r.childId === bia.id)).toBe(false);
    expect(data.templates.every((t) => t.childIds.length > 0 && !t.childIds.includes(bia.id))).toBe(true);
    const ids = new Set(data.occurrences.map((o) => o.id));
    expect(data.approvals.every((a) => ids.has(a.occurrenceId))).toBe(true);
  });
});
