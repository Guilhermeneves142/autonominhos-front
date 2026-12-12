import type { IconName } from "./icons";

// Domain entities and value objects. Pure TypeScript: no React, no I/O.

export type ID = string;

export type Period = "morning" | "afternoon" | "evening";

/** How a task's completion is confirmed (P03). */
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

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export interface Family {
  id: ID;
  name: string;
}

export interface Guardian {
  id: ID;
  familyId: ID;
  name: string;
  email: string;
  /** Initial shown on the avatar (guardians do not use an icon). */
  avatar: string;
  status: "active" | "invited";
}

export interface Child {
  id: ID;
  familyId: ID;
  name: string;
  birthYear: number;
  grade: string; // school grade
  avatar: IconName;
  color: string; // identification color (always accompanied by name + avatar)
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
  /** Days of the week when the task happens (simplified recurrence). */
  weekdays: Weekday[];
  period: Period;
  time: string; // "07:30"
  estimatedMinutes: number;
  confirmationLevel: ConfirmationLevel;
  points: number;
  skillId: ID;
  childIds: ID[];
  /** Tasks with the same group form an "Eu escolho": the child does 1 of them. */
  choiceGroupId?: ID;
  archived?: boolean;
}

export interface ChoiceGroup {
  id: ID;
  title: string; // "Escolha sua atividade da tarde" (choose your afternoon activity)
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
  evidence?: string; // photo (in the prototype, a label)
  note?: string; // guardian's note when sending it back
  /** Order chosen by the child within the period (Eu escolho a ordem). */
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
  amount: number; // + earned, - redeemed
  reason: "task" | "redemption" | "bonus";
  refId: ID; // occurrence or redemption: unique → never credits twice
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
}

export interface AuditEntry {
  id: ID;
  guardianId: ID;
  action: string;
  at: string;
}

// ---------- Preferences (A01–A05) ----------

export type FontLevel = 1 | 2 | 3 | 4;
export type ReadingFont = "standard" | "atkinson" | "lexend" | "opendyslexic";

export interface Preferences {
  fontLevel: FontLevel;
  theme: "light" | "dark";
  contrast: "standard" | "high";
  readingFont: ReadingFont;
  /** Extra reading spacing: what the evidence shows helps (see docs/03). */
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
