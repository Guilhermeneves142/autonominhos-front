import type { IconName } from "./icons";
// Linguagem do app: encorajamento descritivo, nunca punição (ADR-0010).
import type { Category, ConfirmationLevel, SchoolEventKind, TaskStatus } from "./types";

export const CATEGORY_LABEL: Record<Category, { label: string; icon: IconName }> = {
  autocuidado: { label: "Autocuidado", icon: "Sparkles" },
  estudo: { label: "Estudo", icon: "BookOpen" },
  casa: { label: "Casa", icon: "House" },
  organizacao: { label: "Organização", icon: "Backpack" },
  saude: { label: "Saúde", icon: "Apple" },
  familia: { label: "Família", icon: "Heart" },
};

export const CONFIRMATION_LABEL: Record<ConfirmationLevel, { label: string; hint: string }> = {
  auto: { label: "Confio em você", hint: "Concluída quando a criança marca como feita" },
  foto: { label: "Com foto", hint: "A criança envia uma foto e você confirma" },
  responsavel: { label: "Responsável confirma", hint: "Vai para a fila de confirmação" },
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  agendada: "A fazer",
  em_andamento: "Fazendo",
  pausada: "Pausada",
  enviada: "Aguardando confirmação",
  tentar_de_novo: "Vamos tentar de novo",
  concluida: "Feita",
  nao_realizada: "Não aconteceu",
};

export const SCHOOL_KIND_LABEL: Record<SchoolEventKind, { label: string; icon: IconName }> = {
  prova: { label: "Prova", icon: "NotebookPen" },
  entrega: { label: "Entrega", icon: "Package" },
  evento: { label: "Evento", icon: "PartyPopper" },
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
