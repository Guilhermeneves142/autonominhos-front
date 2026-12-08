import { describe, expect, it } from "vitest";
import {
  balance,
  canRedeem,
  createSeed,
  masteryFor,
  nextStatus,
  suggestsAutonomy,
  InvalidTransitionError,
} from "./index";

describe("máquina de estados da tarefa", () => {
  it("tarefa com confirmação automática conclui direto", () => {
    expect(nextStatus("em_andamento", "terminar", "auto")).toBe("concluida");
  });
  it("tarefa que exige responsável vai para a fila", () => {
    expect(nextStatus("em_andamento", "terminar", "responsavel")).toBe("enviada");
  });
  it("devolver não pune: vira 'tentar de novo'", () => {
    expect(nextStatus("enviada", "devolver")).toBe("tentar_de_novo");
    expect(nextStatus("tentar_de_novo", "tentar_novamente")).toBe("em_andamento");
  });
  it("não permite aprovar algo que não foi enviado", () => {
    expect(() => nextStatus("agendada", "aprovar")).toThrow(InvalidTransitionError);
  });
});

describe("pontos", () => {
  it("saldo é a soma do extrato da criança", () => {
    const entries = [
      { id: "1", childId: "a", amount: 10, reason: "tarefa" as const, refId: "o1", createdBy: "x", at: "" },
      { id: "2", childId: "a", amount: -4, reason: "troca" as const, refId: "r1", createdBy: "x", at: "" },
      { id: "3", childId: "b", amount: 99, reason: "tarefa" as const, refId: "o2", createdBy: "x", at: "" },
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
    expect(seed.occurrences.some((o) => o.status === "enviada")).toBe(true);
    for (const c of seed.children) expect(balance(seed.points, c.id)).toBeGreaterThan(0);
  });
});
