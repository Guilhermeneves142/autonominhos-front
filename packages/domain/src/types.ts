import type { IconName } from "./icons";

// Entidades e objetos de valor do domínio. TypeScript puro: sem React, sem I/O.

export type ID = string;

export type Period = "morning" | "afternoon" | "evening";

/** Como a conclusão de uma tarefa é confirmada (P03). */
export type ConfirmationLevel = "auto" | "photo" | "guardian";

export type TaskStatus =
  | "scheduled"
  | "in_progress"
  | "paused"
  | "submitted"
  | "try_again"
  | "completed"
  | "missed";

export type Category =
  | "self_care"
  | "study"
  | "home"
  | "organization"
  | "health"
  | "family";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo

export interface Family {
  id: ID;
  name: string;
}

export interface Guardian {
  id: ID;
  familyId: ID;
  name: string;
  email: string;
  /** Inicial exibida no avatar (responsáveis não usam ícone). */
  avatar: string;
  status: "active" | "invited";
}

export interface Child {
  id: ID;
  familyId: ID;
  name: string;
  birthYear: number;
  grade: string; // série escolar
  avatar: IconName;
  color: string; // cor de identificação (sempre acompanhada de nome + avatar)
  pairedDevice?: string;
}

export interface Step {
  id: ID;
  label: string;
  icon?: IconName;
}

export interface Skill {
  id: ID;
  name: string;
  icon: IconName;
  description: string;
}

export interface TaskTemplate {
  id: ID;
  familyId: ID;
  title: string;
  icon: IconName;
  category: Category;
  steps: Step[];
  /** Dias da semana em que a tarefa acontece (recorrência simplificada). */
  weekdays: Weekday[];
  period: Period;
  time: string; // "07:30"
  estimatedMinutes: number;
  confirmationLevel: ConfirmationLevel;
  points: number;
  skillId: ID;
  childIds: ID[];
  /** Tarefas com o mesmo grupo formam um "Eu escolho": a criança faz 1 delas. */
  choiceGroupId?: ID;
  archived?: boolean;
}

export interface ChoiceGroup {
  id: ID;
  title: string; // "Escolha sua atividade da tarde"
  templateIds?: ID[];
}

export interface TaskOccurrence {
  id: ID;
  templateId: ID;
  childId: ID;
  date: string; // YYYY-MM-DD
  status: TaskStatus;
  completedSteps: ID[];
  startedAt?: string;
  submittedAt?: string;
  evidence?: string; // foto (no protótipo, um rótulo)
  note?: string; // recado do responsável ao devolver
  /** Ordem escolhida pela criança dentro do período (Eu escolho a ordem). */
  order?: number;
}

export interface Approval {
  id: ID;
  occurrenceId: ID;
  guardianId: ID;
  decision: "approved" | "try_again";
  note?: string;
  at: string;
}

export interface PointEntry {
  id: ID;
  childId: ID;
  amount: number; // + ganho, - troca
  reason: "task" | "redemption" | "bonus";
  refId: ID; // ocorrência ou troca: único → nunca credita em dobro
  createdBy: ID;
  at: string;
}

export interface Experience {
  id: ID;
  familyId: ID;
  title: string;
  icon: IconName;
  cost: number;
  description?: string;
  suggestedByChildId?: ID;
  status: "active" | "suggested";
}

export interface Redemption {
  id: ID;
  experienceId: ID;
  childId: ID;
  status: "pending" | "fulfilled";
  at: string;
}

export interface HelpRequest {
  id: ID;
  occurrenceId: ID;
  childId: ID;
  at: string;
  acknowledgedBy?: ID;
}

export type SchoolEventKind = "exam" | "assignment" | "event";

export interface SchoolEvent {
  id: ID;
  childId: ID;
  kind: SchoolEventKind;
  title: string;
  subject?: string;
  date: string; // YYYY-MM-DD
  time?: string;
  source: "manual" | "fiap";
  /** Tarefa do plano de estudo desta prova, enquanto ele estiver valendo. */
  studyTaskId?: ID;
}

export type NotificationKind =
  | "help"
  | "submitted"
  | "redemption"
  | "school"
  | "achievement"
  | "summary"
  | "invite";

export interface AppNotification {
  id: ID;
  kind: NotificationKind;
  title: string;
  body: string;
  at: string;
  read: boolean;
  childId?: ID;
  /** Registro ligado ao aviso (compromisso, tarefa, troca), para abrir o destino. */
  refId?: ID;
}

export interface AuditEntry {
  id: ID;
  guardianId: ID;
  action: string;
  at: string;
}

// ---------- Preferências (A01–A05) ----------

export type FontLevel = 1 | 2 | 3 | 4;
export type ReadingFont = "standard" | "atkinson" | "lexend" | "opendyslexic";

export interface Preferences {
  fontLevel: FontLevel;
  theme: "light" | "dark";
  contrast: "standard" | "high";
  readingFont: ReadingFont;
  /** Espaçamento extra de leitura: o que a evidência mostra que ajuda (ver docs/03). */
  extraSpacing: boolean;
  complexity: "simple" | "standard";
  reducedMotion: boolean;
  sounds: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  fontLevel: 2,
  theme: "light",
  contrast: "standard",
  readingFont: "standard",
  extraSpacing: false,
  complexity: "standard",
  reducedMotion: false,
  sounds: true,
};
