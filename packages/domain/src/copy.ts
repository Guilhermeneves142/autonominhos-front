import type { IconName } from "./icons";
// The app's language: descriptive encouragement, never punishment (ADR-0010).
import type { Category, ConfirmationLevel, SchoolEventKind, TaskStatus } from "./types";

export const CATEGORY_LABEL: Record<Category, { label: string; icon: IconName }> = {
  self_care: { label: "Autocuidado", icon: "Sparkles" },
  study: { label: "Estudo", icon: "BookOpen" },
  home: { label: "Casa", icon: "House" },
  organization: { label: "Organização", icon: "Backpack" },
  health: { label: "Saúde", icon: "Apple" },
  family: { label: "Família", icon: "Heart" },
};

export const CONFIRMATION_LABEL: Record<ConfirmationLevel, { label: string; hint: string }> = {
  auto: { label: "Confio em você", hint: "Concluída quando a criança marca como feita" },
  photo: { label: "Com foto", hint: "A criança envia uma foto e você confirma" },
  guardian: { label: "Responsável confirma", hint: "Vai para a fila de confirmação" },
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  scheduled: "A fazer",
  in_progress: "Fazendo",
  paused: "Pausada",
  submitted: "Aguardando confirmação",
  try_again: "Vamos tentar de novo",
  completed: "Feita",
  missed: "Não aconteceu",
};

export const SCHOOL_KIND_LABEL: Record<SchoolEventKind, { label: string; icon: IconName }> = {
  exam: { label: "Prova", icon: "NotebookPen" },
  assignment: { label: "Entrega", icon: "Package" },
  event: { label: "Evento", icon: "PartyPopper" },
};

/** Descriptive feedback: talks about effort and process, not about "well done". */
export function encouragement(taskTitle: string, stepsDone: number): string {
  const msgs = [
    `Você fez ${stepsDone} ${stepsDone === 1 ? "etapa" : "etapas"} de "${taskTitle}" do seu jeito.`,
    `Você terminou "${taskTitle}" sem ninguém precisar lembrar.`,
    `Passo a passo, você chegou ao fim de "${taskTitle}".`,
  ];
  return msgs[taskTitle.length % msgs.length];
}

export const RETRY_SUGGESTIONS = [
  "Faltou só um pedacinho. Vamos olhar juntos?",
  "Quase lá! Confere a última etapa comigo?",
  "Bora tentar de novo amanhã com calma.",
];
