import type { IconName } from "./icons";
// Pure business rules (R1–R10 in docs/05-dominio.md).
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

// ---------- Occurrence state machine ----------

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
 * Next state. "finish" depends on the confirmation level:
 * auto → completed directly; photo/guardian → submitted to the queue.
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

// ---------- Points (ledger) ----------

/** R1: the balance is always the sum of the ledger. */
export function balance(entries: PointEntry[], childId: string): number {
  return entries
    .filter((e) => e.childId === childId)
    .reduce((sum, e) => sum + e.amount, 0);
}

/** R4: one reference (occurrence/redemption) produces at most one entry. */
export function hasEntryFor(entries: PointEntry[], refId: string): boolean {
  return entries.some((e) => e.refId === refId);
}

/** R2 */
export function canRedeem(currentBalance: number, cost: number): boolean {
  return cost > 0 && currentBalance >= cost;
}

// ---------- Skills and domain ----------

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

/** R10: on reaching "Consigo sozinho", suggest automatic confirmation to the parents. */
export function suggestsAutonomy(xp: number): boolean {
  return masteryFor(xp).index >= 2;
}

// ---------- Choices (Eu escolho) ----------

/** R6: in a choice group, only 1 occurrence can leave "scheduled" per day. */
export function choiceMade(
  groupOccurrences: TaskOccurrence[],
): TaskOccurrence | undefined {
  return groupOccurrences.find((o) => o.status !== "scheduled" && o.status !== "missed");
}

// ---------- Timeline (C01, P07) ----------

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

// ---------- Accessibility ----------

/** A01: 4 levels, multiplying the system scale (100% = what the user configured). */
export const FONT_SCALE: Record<FontLevel, number> = { 1: 0.9, 2: 1, 3: 1.15, 4: 1.3 };

// ---------- Dates ----------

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

/** Monday of the week of `d`. */
export function startOfWeek(d: Date): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (copy.getDay() + 6) % 7;
  return addDays(copy, -diff);
}
