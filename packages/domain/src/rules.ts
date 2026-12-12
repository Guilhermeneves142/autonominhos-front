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
  | "start"
  | "pause"
  | "resume"
  | "finish"
  | "approve"
  | "send_back"
  | "retry"
  | "end_day";

const TRANSITIONS: Record<TaskStatus, Partial<Record<TaskEvent, TaskStatus>>> = {
  scheduled: { start: "in_progress", end_day: "missed" },
  in_progress: { pause: "paused", finish: "submitted" },
  paused: { resume: "in_progress" },
  submitted: { approve: "completed", send_back: "try_again" },
  try_again: { retry: "in_progress" },
  completed: {},
  missed: {},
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
  confirmation: ConfirmationLevel = "guardian",
): TaskStatus {
  if (from === "in_progress" && event === "finish" && confirmation === "auto") {
    return "completed";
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

/** R6: num grupo de escolha, só 1 ocorrência pode sair de "scheduled" no dia. */
export function choiceMade(
  groupOccurrences: TaskOccurrence[],
): TaskOccurrence | undefined {
  return groupOccurrences.find((o) => o.status !== "scheduled" && o.status !== "missed");
}

// ---------- Linha do tempo (C01, P07) ----------

export const PERIODS: { id: Period; label: string; icon: IconName; range: [number, number] }[] = [
  { id: "morning", label: "Manhã", icon: "Sunrise", range: [5, 12] },
  { id: "afternoon", label: "Tarde", icon: "Sun", range: [12, 18] },
  { id: "evening", label: "Noite", icon: "Moon", range: [18, 24] },
];

export function periodForHour(hour: number): Period {
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export type TimelineItem =
  | { kind: "task"; time: string; period: Period; occurrence: TaskOccurrence; template: TaskTemplate }
  | { kind: "school"; time: string; period: Period; event: SchoolEvent };

export function buildTimeline(
  occurrences: TaskOccurrence[],
  templates: TaskTemplate[],
  events: SchoolEvent[],
): TimelineItem[] {
  const items: TimelineItem[] = [];
  for (const occurrence of occurrences) {
    const template = templates.find((t) => t.id === occurrence.templateId);
    if (!template) continue;
    items.push({ kind: "task", time: template.time, period: template.period, occurrence, template });
  }
  for (const event of events) {
    const time = event.time ?? "08:00";
    items.push({ kind: "school", time, period: periodForHour(Number(time.slice(0, 2))), event });
  }
  return items.sort((a, b) => {
    const ao = a.kind === "task" ? a.occurrence.order : undefined;
    const bo = b.kind === "task" ? b.occurrence.order : undefined;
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
