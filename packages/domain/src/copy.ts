import type { IconName } from "./icons";
// Linguagem do app: encorajamento descritivo, nunca punição (ADR-0010).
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

/** Feedback descritivo: fala do esforço e do processo, não do "muito bem". */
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

export type AchievementCode =
  | "first_task"
  | "ten_in_a_week"
  | "self_reliant"
  | "asked_for_help"
  | "first_experience"
  | "teaches_others";

/** Conquistas (C05): marcos da jornada toda. Uma vez conquistadas, não se perdem (ADR-0026). */
export const ACHIEVEMENT_LABEL: Record<AchievementCode, { title: string; description: string }> = {
  first_task: { title: "Primeiro passo", description: "Fez a primeira tarefa" },
  ten_in_a_week: { title: "Dez de dez", description: "10 tarefas feitas numa mesma semana" },
  self_reliant: { title: "Consigo sozinho", description: "Chegou a esse nível em uma habilidade" },
  asked_for_help: { title: "Pedir ajuda também é coragem", description: "Pediu ajuda quando precisou" },
  first_experience: { title: "Primeira experiência", description: "Trocou pontos por um momento em família" },
  teaches_others: { title: "Ensino os outros", description: "Dominou de verdade uma habilidade" },
};
