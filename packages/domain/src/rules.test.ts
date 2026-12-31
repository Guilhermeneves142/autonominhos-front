import { describe, expect, it } from "vitest";
import {
  balance,
  canRedeem,
  createSeed,
  diffSchoolSync,
  masteryFor,
  missingOccurrences,
  nextStatus,
  startNewDay,
  studyWeekdays,
  suggestsAutonomy,
  InvalidTransitionError,
} from "./index";
import type { TaskOccurrence, Weekday } from "./index";

describe("máquina de estados da tarefa", () => {
  it("tarefa com confirmação automática conclui direto", () => {
    expect(nextStatus("in_progress", "finish", "auto")).toBe("completed");
  });
  it("tarefa que exige responsável vai para a fila", () => {
    expect(nextStatus("in_progress", "finish", "guardian")).toBe("submitted");
  });
  it("devolver não pune: vira 'tentar de novo'", () => {
    expect(nextStatus("submitted", "send_back")).toBe("try_again");
    expect(nextStatus("try_again", "retry")).toBe("in_progress");
  });
  it("não permite aprovar algo que não foi enviado", () => {
    expect(() => nextStatus("scheduled", "approve")).toThrow(InvalidTransitionError);
  });
});

describe("pontos", () => {
  it("saldo é a soma do extrato da criança", () => {
    const entries = [
      { id: "1", childId: "a", amount: 10, reason: "task" as const, refId: "o1", createdBy: "x", at: "" },
      { id: "2", childId: "a", amount: -4, reason: "redemption" as const, refId: "r1", createdBy: "x", at: "" },
      { id: "3", childId: "b", amount: 99, reason: "task" as const, refId: "o2", createdBy: "x", at: "" },
    ];
    expect(balance(entries, "a")).toBe(6);
  });
  it("não troca sem saldo suficiente", () => {
    expect(canRedeem(30, 40)).toBe(false);
    expect(canRedeem(40, 40)).toBe(true);
  });
});

describe("domínio de habilidade", () => {
  it("sobe de nível por limiares", () => {
    expect(masteryFor(0).label).toBe("Descobrindo");
    expect(masteryFor(5).label).toBe("Praticando");
    expect(masteryFor(15).label).toBe("Consigo sozinho");
    expect(masteryFor(30).label).toBe("Ensino os outros");
  });
  it("sugere autonomia a partir de 'Consigo sozinho'", () => {
    expect(suggestsAutonomy(14)).toBe(false);
    expect(suggestsAutonomy(15)).toBe(true);
  });
});

describe("dados de exemplo", () => {
  it("geram fila de confirmação e saldos positivos", () => {
    const seed = createSeed(new Date("2026-12-03T18:00:00"));
    expect(seed.occurrences.some((o) => o.status === "submitted")).toBe(true);
    for (const c of seed.children) expect(balance(seed.points, c.id)).toBeGreaterThan(0);
  });
});

describe("plano de estudo", () => {
  it("perto da prova, só os dias até a véspera", () => {
    // 09/12/2026 é quarta; a prova é no sábado.
    expect(studyWeekdays("2026-12-09", "2026-12-12")).toEqual([3, 4, 5]);
    expect(studyWeekdays("2026-12-11", "2026-12-14")).toEqual([0, 5, 6]);
  });
  it("com uma semana ou mais, todos os dias", () => {
    expect(studyWeekdays("2026-12-09", "2027-01-20")).toHaveLength(7);
  });
  it("no dia da prova não sobra dia para estudar", () => {
    expect(studyWeekdays("2026-12-09", "2026-12-09")).toEqual([]);
  });
});

describe("mudanças vindas da escola", () => {
  const today = "2026-12-09";
  const entry = { id: "x1", childId: "c1", kind: "exam" as const, title: "Prova", subject: "Relevo", date: "2026-12-14", time: "08:00" };
  const stored = { ...entry, source: "fiap" as const, studyTaskId: "t1" };

  it("repetir não muda nada", () => {
    expect(diffSchoolSync([stored], [entry], today)).toEqual({ created: [], updated: [], cancelled: [] });
  });
  it("traz o novo e atualiza o remarcado sem perder o vínculo do plano", () => {
    const { created, updated } = diffSchoolSync([stored], [{ ...entry, date: "2026-12-16" }, { ...entry, id: "x2" }], today);
    expect(created.map((e) => e.id)).toEqual(["x2"]);
    expect(updated[0].after).toMatchObject({ id: "x1", date: "2026-12-16", studyTaskId: "t1" });
  });
  it("cancela só o que a escola disse que cancelou, e nunca o que já passou", () => {
    expect(diffSchoolSync([stored], [], today).cancelled).toEqual([]);
    expect(diffSchoolSync([stored], [{ ...entry, cancelled: true }], today).cancelled).toEqual([stored]);
    expect(diffSchoolSync([stored], [{ ...entry, cancelled: true }], "2026-12-15").cancelled).toEqual([]);
  });
  it("não mexe no que a família cadastrou", () => {
    const manual = { ...stored, source: "manual" as const };
    expect(diffSchoolSync([manual], [{ ...entry, cancelled: true }], today).cancelled).toEqual([]);
  });
});

describe("aviso de escola na demonstração", () => {
  it("aponta para um compromisso que existe", () => {
    const seed = createSeed(new Date(2026, 11, 9));
    const notice = seed.notifications.find((n) => n.kind === "school");
    expect(seed.schoolEvents.some((e) => e.id === notice?.refId)).toBe(true);
  });
});

describe("virada do dia", () => {
  const template = { ...createSeed().templates[0], id: "t1", childIds: ["c1"], weekdays: [0, 1, 2, 3, 4, 5, 6] as Weekday[], archived: false };
  const occurrence = (date: string, status: TaskOccurrence["status"]): TaskOccurrence => ({ id: `${date}-${status}`, templateId: "t1", childId: "c1", date, status, completedSteps: [] });
  let n = 0;
  const newId = () => `new-${n++}`;
  // Sexta-feira, à tarde: a hora não pode tirar o domingo da conta.
  const friday = new Date(2027, 0, 1, 15, 30);

  it("gera de hoje até domingo, sem repetir o que já existe", () => {
    expect(missingOccurrences(template, [], friday).map((o) => o.date)).toEqual(["2027-01-01", "2027-01-02", "2027-01-03"]);
    expect(missingOccurrences(template, [occurrence("2027-01-02", "completed")], friday).map((o) => o.date)).toEqual(["2027-01-01", "2027-01-03"]);
  });

  it("numa semana nova, as tarefas continuam aparecendo", () => {
    const monday = new Date(2027, 0, 4, 9);
    const days = startNewDay([occurrence("2027-01-03", "completed")], [template], monday, newId);
    expect(days.map((o) => o.date)).toEqual(["2027-01-03", "2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09", "2027-01-10"]);
  });

  it("o que não começou ontem vira 'não aconteceu'; o que a criança já fez fica", () => {
    const past = (["scheduled", "submitted", "completed", "try_again"] as const).map((s) => occurrence("2026-12-31", s));
    const result = startNewDay(past, [], friday, newId);
    expect(result.map((o) => o.status)).toEqual(["missed", "submitted", "completed", "try_again"]);
  });

  it("tarefa arquivada não volta", () => {
    expect(startNewDay([], [{ ...template, archived: true }], friday, newId)).toEqual([]);
  });
});
