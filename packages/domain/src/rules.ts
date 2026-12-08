import type { IconName } from "./icons";
// Regras de negócio puras (R1–R10 em docs/05-dominio.md).
import type {
  ConfirmationLevel,
  FontLevel,
  Period,
  PointEntry,
  SchoolEvent,
  TaskOccurrence,
  TaskStatus,
  TaskTemplate,
} from "./types";

// ---------- Máquina de estados da ocorrência ----------

export type TaskEvent =
  | "iniciar"
  | "pausar"
  | "retomar"
  | "terminar"
  | "aprovar"
  | "devolver"
  | "tentar_novamente"
  | "encerrar_dia";

const TRANSITIONS: Record<TaskStatus, Partial<Record<TaskEvent, TaskStatus>>> = {
  agendada: { iniciar: "em_andamento", encerrar_dia: "nao_realizada" },
  em_andamento: { pausar: "pausada", terminar: "enviada" },
  pausada: { retomar: "em_andamento" },
  enviada: { aprovar: "concluida", devolver: "tentar_de_novo" },
  tentar_de_novo: { tentar_novamente: "em_andamento" },
  concluida: {},
  nao_realizada: {},
};

export class InvalidTransitionError extends Error {
  constructor(from: TaskStatus, event: TaskEvent) {
    super(`Transição inválida: ${from} --${event}-->`);
  }
}

/**
 * Próximo estado. "terminar" depende do nível de confirmação:
 * auto → concluída direto; foto/responsável → enviada para a fila.
 */
export function nextStatus(
  from: TaskStatus,
  event: TaskEvent,
  confirmation: ConfirmationLevel = "responsavel",
): TaskStatus {
  if (from === "em_andamento" && event === "terminar" && confirmation === "auto") {
    return "concluida";
  }
  const to = TRANSITIONS[from][event];
  if (!to) throw new InvalidTransitionError(from, event);
  return to;
}

export function canTransition(from: TaskStatus, event: TaskEvent): boolean {
  return TRANSITIONS[from][event] !== undefined;
}

// ---------- Pontos (extrato) ----------

/** R1: saldo é sempre a soma do extrato. */
export function balance(entries: PointEntry[], childId: string): number {
  return entries
    .filter((e) => e.childId === childId)
    .reduce((sum, e) => sum + e.amount, 0);
}

/** R4: uma referência (ocorrência/troca) gera no máximo um lançamento. */
export function hasEntryFor(entries: PointEntry[], refId: string): boolean {
  return entries.some((e) => e.refId === refId);
}

/** R2 */
export function canRedeem(currentBalance: number, cost: number): boolean {
  return cost > 0 && currentBalance >= cost;
}

// ---------- Habilidades e domínio ----------

export const MASTERY_LEVELS = [
  { min: 0, label: "Descobrindo", icon: "Sprout" },
  { min: 5, label: "Praticando", icon: "Leaf" },
  { min: 15, label: "Consigo sozinho", icon: "TreeDeciduous" },
  { min: 30, label: "Ensino os outros", icon: "Star" },
] as const;

export function masteryFor(xp: number) {
  let index = 0;
  MASTERY_LEVELS.forEach((lvl, i) => {
    if (xp >= lvl.min) index = i;
  });
  const current = MASTERY_LEVELS[index];
  const next = MASTERY_LEVELS[index + 1];
  const progress = next ? (xp - current.min) / (next.min - current.min) : 1;
  return {
    index,
    label: current.label,
    icon: current.icon,
    next: next?.label,
    toNext: next ? next.min - xp : 0,
    progress: Math.max(0, Math.min(1, progress)),
  };
}

/** R10: ao chegar em "Consigo sozinho", sugerir aos pais confirmação automática. */
export function suggestsAutonomy(xp: number): boolean {
  return masteryFor(xp).index >= 2;
}

// ---------- Escolhas (Eu escolho) ----------

/** R6: num grupo de escolha, só 1 ocorrência pode sair de "agendada" no dia. */
export function choiceMade(
  groupOccurrences: TaskOccurrence[],
): TaskOccurrence | undefined {
  return groupOccurrences.find((o) => o.status !== "agendada" && o.status !== "nao_realizada");
}

// ---------- Linha do tempo (C01, P07) ----------

export const PERIODS: { id: Period; label: string; icon: IconName; range: [number, number] }[] = [
  { id: "manha", label: "Manhã", icon: "Sunrise", range: [5, 12] },
  { id: "tarde", label: "Tarde", icon: "Sun", range: [12, 18] },
  { id: "noite", label: "Noite", icon: "Moon", range: [18, 24] },
];

export function periodForHour(hour: number): Period {
  if (hour < 12) return "manha";
  if (hour < 18) return "tarde";
  return "noite";
}

export type TimelineItem =
  | { kind: "tarefa"; time: string; period: Period; occurrence: TaskOccurrence; template: TaskTemplate }
  | { kind: "escola"; time: string; period: Period; event: SchoolEvent };

export function buildTimeline(
  occurrences: TaskOccurrence[],
  templates: TaskTemplate[],
  events: SchoolEvent[],
): TimelineItem[] {
  const items: TimelineItem[] = [];
  for (const occurrence of occurrences) {
    const template = templates.find((t) => t.id === occurrence.templateId);
    if (!template) continue;
    items.push({ kind: "tarefa", time: template.time, period: template.period, occurrence, template });
  }
  for (const event of events) {
    const time = event.time ?? "08:00";
    items.push({ kind: "escola", time, period: periodForHour(Number(time.slice(0, 2))), event });
  }
  return items.sort((a, b) => {
    const ao = a.kind === "tarefa" ? a.occurrence.order : undefined;
    const bo = b.kind === "tarefa" ? b.occurrence.order : undefined;
    if (a.period === b.period && ao !== undefined && bo !== undefined) return ao - bo;
    return a.time.localeCompare(b.time);
  });
}

// ---------- Acessibilidade ----------

/** A01: 4 níveis, multiplicando a escala do sistema (100% = o que o usuário configurou). */
export const FONT_SCALE: Record<FontLevel, number> = { 1: 0.9, 2: 1, 3: 1.15, 4: 1.3 };

// ---------- Datas ----------

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** Segunda-feira da semana de `d`. */
export function startOfWeek(d: Date): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (copy.getDay() + 6) % 7;
  return addDays(copy, -diff);
}
