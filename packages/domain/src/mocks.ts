import type { IconName } from "./icons";
// Dados de exemplo para o protótipo (sem backend). Gerados relativos a "hoje"
// para a semana sempre parecer viva.
import { addDays, isoDate, startOfWeek } from "./rules";
import type {
  AppNotification,
  Approval,
  AuditEntry,
  Child,
  ChoiceGroup,
  Experience,
  Family,
  Guardian,
  HelpRequest,
  PointEntry,
  Preferences,
  Redemption,
  SchoolEvent,
  Skill,
  TaskOccurrence,
  TaskTemplate,
  Weekday,
} from "./types";
import { DEFAULT_PREFERENCES } from "./types";

export interface AppData {
  family: Family;
  guardians: Guardian[];
  children: Child[];
  skills: Skill[];
  choiceGroups: ChoiceGroup[];
  templates: TaskTemplate[];
  occurrences: TaskOccurrence[];
  approvals: Approval[];
  points: PointEntry[];
  experiences: Experience[];
  redemptions: Redemption[];
  helpRequests: HelpRequest[];
  schoolEvents: SchoolEvent[];
  notifications: AppNotification[];
  audit: AuditEntry[];
  skillXpBase: Record<string, Record<string, number>>;
  preferences: Record<string, Preferences>; // por guardianId ou childId
  guardianPin: string;
}

const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5];
const EVERYDAY: Weekday[] = [0, 1, 2, 3, 4, 5, 6];

let seq = 0;
const id = (p: string) => `${p}_${(++seq).toString(36)}`;
const steps = (...labels: string[]) => labels.map((label, i) => ({ id: `s${i + 1}`, label }));

export function createSeed(today: Date = new Date()): AppData {
  seq = 0;
  const family: Family = { id: "fam_1", name: "Família Andrade" };

  const guardians: Guardian[] = [
    { id: "g_marina", familyId: family.id, name: "Marina", email: "marina@exemplo.com", avatar: "M", status: "active" },
    { id: "g_rafael", familyId: family.id, name: "Rafael", email: "rafael@exemplo.com", avatar: "R", status: "active" },
    { id: "g_celia", familyId: family.id, name: "Vó Célia", email: "celia@exemplo.com", avatar: "C", status: "invited" },
  ];

  const children: Child[] = [
    { id: "c_lia", familyId: family.id, name: "Lia", birthYear: today.getFullYear() - 7, grade: "2º ano · Fund. I", avatar: "Cat", color: "#ffc93c", pairedDevice: "Tablet da sala" },
    { id: "c_theo", familyId: family.id, name: "Theo", birthYear: today.getFullYear() - 11, grade: "6º ano · Fund. II", avatar: "Turtle", color: "#1e9e5a" },
    { id: "c_bia", familyId: family.id, name: "Bia", birthYear: today.getFullYear() - 15, grade: "1º ano · Médio técnico", avatar: "Bird", color: "#8b7be0", pairedDevice: "Celular da Bia" },
  ];

  const skills: Skill[] = [
    { id: "sk_auto", name: "Cuidar de mim", icon: "Sparkles", description: "Higiene, vestir-se, se preparar para o dia" },
    { id: "sk_org", name: "Organização", icon: "Backpack", description: "Mochila, quarto, materiais e horários" },
    { id: "sk_estudo", name: "Estudo", icon: "Library", description: "Lição, leitura e preparação para provas" },
    { id: "sk_casa", name: "Ajudar em casa", icon: "House", description: "Tarefas que cuidam do espaço de todos" },
    { id: "sk_leitura", name: "Leitura", icon: "BookOpen", description: "Ler por prazer, todo dia um pouco" },
  ];

  const choiceGroups: ChoiceGroup[] = [
    { id: "cg_tarde_lia", title: "Escolha sua atividade da tarde" },
  ];

  const L = "c_lia", T = "c_theo", B = "c_bia";
  const tpl = (t: Omit<TaskTemplate, "id" | "familyId">): TaskTemplate => ({ id: id("t"), familyId: family.id, ...t });

  const templates: TaskTemplate[] = [
    tpl({ title: "Escovar os dentes", icon: "Sparkles", category: "self_care", steps: steps("Pegar a escova", "Colocar pasta (um grão de ervilha)", "Escovar em cima e embaixo", "Enxaguar e guardar"), weekdays: EVERYDAY, period: "morning", time: "07:00", estimatedMinutes: 3, confirmationLevel: "auto", points: 5, skillId: "sk_auto", childIds: [L, T] }),
    tpl({ title: "Arrumar a cama", icon: "BedDouble", category: "home", steps: steps("Esticar o lençol", "Arrumar o travesseiro", "Dobrar a coberta"), weekdays: WEEKDAYS, period: "morning", time: "07:10", estimatedMinutes: 5, confirmationLevel: "photo", points: 10, skillId: "sk_casa", childIds: [L, T, B] }),
    tpl({ title: "Tomar café da manhã", icon: "Croissant", category: "health", steps: [], weekdays: WEEKDAYS, period: "morning", time: "07:20", estimatedMinutes: 15, confirmationLevel: "auto", points: 5, skillId: "sk_auto", childIds: [L, T, B] }),
    tpl({ title: "Lição de casa", icon: "Pencil", category: "study", steps: steps("Abrir a agenda e ver a lição", "Separar o material", "Fazer os exercícios", "Guardar tudo na mochila"), weekdays: WEEKDAYS, period: "afternoon", time: "15:00", estimatedMinutes: 30, confirmationLevel: "guardian", points: 20, skillId: "sk_estudo", childIds: [L, T] }),
    tpl({ title: "Ler um livrinho", icon: "BookOpen", category: "study", steps: steps("Escolher o livro", "Ler 10 páginas", "Contar para alguém o que leu"), weekdays: WEEKDAYS, period: "afternoon", time: "16:00", estimatedMinutes: 15, confirmationLevel: "auto", points: 10, skillId: "sk_leitura", childIds: [L], choiceGroupId: "cg_tarde_lia" }),
    tpl({ title: "Montar quebra-cabeça", icon: "Puzzle", category: "family", steps: steps("Separar as bordas", "Montar a moldura", "Completar o meio"), weekdays: WEEKDAYS, period: "afternoon", time: "16:00", estimatedMinutes: 20, confirmationLevel: "auto", points: 10, skillId: "sk_org", childIds: [L], choiceGroupId: "cg_tarde_lia" }),
    tpl({ title: "Regar as plantas", icon: "Sprout", category: "home", steps: steps("Encher o regador", "Regar cada vaso", "Guardar o regador"), weekdays: WEEKDAYS, period: "afternoon", time: "16:00", estimatedMinutes: 10, confirmationLevel: "photo", points: 10, skillId: "sk_casa", childIds: [L], choiceGroupId: "cg_tarde_lia" }),
    tpl({ title: "Estudar para a prova", icon: "Brain", category: "study", steps: steps("Revisar o caderno", "Fazer 5 exercícios", "Anotar dúvidas para o professor"), weekdays: WEEKDAYS, period: "afternoon", time: "17:00", estimatedMinutes: 40, confirmationLevel: "guardian", points: 25, skillId: "sk_estudo", childIds: [T, B] }),
    tpl({ title: "Projeto do curso técnico", icon: "Laptop", category: "study", steps: steps("Abrir o repositório", "Avançar uma funcionalidade", "Fazer commit com mensagem clara"), weekdays: [1, 3, 5], period: "evening", time: "19:30", estimatedMinutes: 60, confirmationLevel: "auto", points: 25, skillId: "sk_estudo", childIds: [B] }),
    tpl({ title: "Lavar a louça do jantar", icon: "Utensils", category: "home", steps: steps("Tirar os restos", "Lavar", "Secar e guardar"), weekdays: [1, 3, 5], period: "evening", time: "20:00", estimatedMinutes: 20, confirmationLevel: "guardian", points: 20, skillId: "sk_casa", childIds: [B, T] }),
    tpl({ title: "Arrumar a mochila", icon: "Backpack", category: "organization", steps: steps("Ver o horário de amanhã", "Colocar os cadernos certos", "Conferir estojo e garrafinha", "Deixar a mochila na porta"), weekdays: [0, 1, 2, 3, 4], period: "evening", time: "20:00", estimatedMinutes: 10, confirmationLevel: "guardian", points: 15, skillId: "sk_org", childIds: [L, T] }),
    tpl({ title: "Banho e pijama", icon: "Bath", category: "self_care", steps: steps("Separar o pijama", "Tomar banho", "Pendurar a toalha"), weekdays: EVERYDAY, period: "evening", time: "20:30", estimatedMinutes: 20, confirmationLevel: "auto", points: 10, skillId: "sk_auto", childIds: [L] }),
  ];

  // ----- Ocorrências da semana -----
  const monday = startOfWeek(today);
  const todayIso = isoDate(today);
  const nowHour = today.getHours();
  const occurrences: TaskOccurrence[] = [];

  for (let i = 0; i < 7; i++) {
    const day = addDays(monday, i);
    const date = isoDate(day);
    const wd = day.getDay() as Weekday;
    const isPast = date < todayIso;
    const isToday = date === todayIso;

    for (const t of templates) {
      if (!t.weekdays.includes(wd)) continue;
      for (const childId of t.childIds) {
        let status: TaskOccurrence["status"] = "scheduled";
        if (isPast) {
          // Passado: quase tudo feito, algumas "não aconteceram" (sem punição)
          const hash = (t.title.length + i + childId.length) % 7;
          status = hash === 0 ? "missed" : "completed";
          if (t.choiceGroupId && t.title !== "Ler um livrinho") status = "missed";
        } else if (isToday) {
          const h = Number(t.time.slice(0, 2));
          if (t.choiceGroupId) status = "scheduled";
          else if (h < nowHour - 1) status = t.confirmationLevel === "auto" ? "completed" : "submitted";
          else status = "scheduled";
        }
        occurrences.push({
          id: id("o"),
          templateId: t.id,
          childId,
          date,
          status,
          completedSteps: status === "completed" || status === "submitted" ? t.steps.map((s) => s.id) : [],
          submittedAt: status === "submitted" ? new Date(today.getTime() - 40 * 60000).toISOString() : undefined,
          evidence: status === "submitted" && t.confirmationLevel === "photo" ? "foto-cama.jpg" : undefined,
        });
      }
    }
  }

  // Garante itens na fila de confirmação para a demo
  const todays = occurrences.filter((o) => o.date === todayIso);
  const ensureSent = (title: string, childId: string) => {
    const t = templates.find((x) => x.title === title)!;
    const o = todays.find((x) => x.templateId === t.id && x.childId === childId);
    if (o) {
      o.status = "submitted";
      o.completedSteps = t.steps.map((s) => s.id);
      o.submittedAt = new Date(today.getTime() - 25 * 60000).toISOString();
      if (t.confirmationLevel === "photo") o.evidence = "foto.jpg";
    }
  };
  ensureSent("Arrumar a cama", L);
  ensureSent("Arrumar a cama", T);
  ensureSent("Arrumar a cama", B);
  ensureSent("Lição de casa", T);
  // Escovar os dentes da manhã já feito
  todays
    .filter((o) => templates.find((t) => t.id === o.templateId)?.title === "Escovar os dentes")
    .forEach((o) => { if (nowHour >= 8) { o.status = "completed"; o.completedSteps = ["s1", "s2", "s3", "s4"]; } });

  // ----- Extrato de pontos (saldo inicial + tarefas concluídas) -----
  const points: PointEntry[] = [
    { id: id("p"), childId: L, amount: 35, reason: "bonus", refId: "inicio_lia", createdBy: "g_marina", at: addDays(monday, -7).toISOString() },
    { id: id("p"), childId: T, amount: 60, reason: "bonus", refId: "inicio_theo", createdBy: "g_marina", at: addDays(monday, -7).toISOString() },
    { id: id("p"), childId: B, amount: 90, reason: "bonus", refId: "inicio_bia", createdBy: "g_rafael", at: addDays(monday, -7).toISOString() },
  ];
  for (const o of occurrences) {
    if (o.status !== "completed") continue;
    const t = templates.find((x) => x.id === o.templateId)!;
    points.push({ id: id("p"), childId: o.childId, amount: t.points, reason: "task", refId: o.id, createdBy: "system", at: `${o.date}T21:00:00` });
  }

  const approvals: Approval[] = occurrences
    .filter((o) => o.status === "completed" && templates.find((t) => t.id === o.templateId)!.confirmationLevel !== "auto")
    .map((o, i) => ({
      id: id("a"),
      occurrenceId: o.id,
      guardianId: i % 3 === 0 ? "g_rafael" : "g_marina",
      decision: "approved" as const,
      at: `${o.date}T21:${String(10 + (i % 40)).padStart(2, "0")}:00`,
    }));

  const experiences: Experience[] = [
    { id: id("e"), familyId: family.id, title: "Escolher o filme de sexta", icon: "Clapperboard", cost: 120, description: "Você escolhe, a família assiste junto com pipoca.", status: "active" },
    { id: id("e"), familyId: family.id, title: "Cozinhar juntos", icon: "ChefHat", cost: 180, description: "Uma receita escolhida por você, feita a quatro mãos.", status: "active" },
    { id: id("e"), familyId: family.id, title: "Noite de jogos", icon: "Dices", cost: 150, description: "Jogos de tabuleiro com todo mundo.", status: "active" },
    { id: id("e"), familyId: family.id, title: "Passeio no parque", icon: "TreeDeciduous", cost: 250, description: "Uma manhã de sábado no parque.", status: "active" },
    { id: id("e"), familyId: family.id, title: "Dormir mais tarde no sábado", icon: "Moon", cost: 200, status: "active" },
    { id: id("e"), familyId: family.id, title: "Acampamento na sala", icon: "Tent", cost: 400, description: "Barraca, lanterna e histórias.", status: "active" },
    { id: id("e"), familyId: family.id, title: "Ir à pista de skate", icon: "Bike", cost: 0, suggestedByChildId: T, status: "suggested" },
  ];

  const redemptions: Redemption[] = [
    { id: id("r"), experienceId: experiences[2].id, childId: B, status: "pending", at: addDays(today, -1).toISOString() },
  ];
  points.push({ id: id("p"), childId: B, amount: -experiences[2].cost, reason: "redemption", refId: redemptions[0].id, createdBy: B, at: addDays(today, -1).toISOString() });

  const d = (n: number) => isoDate(addDays(today, n));
  const schoolEvents: SchoolEvent[] = [
    { id: id("se"), childId: T, kind: "exam", title: "Prova de Matemática", subject: "Frações", date: d(2), time: "08:00", source: "fiap" },
    { id: id("se"), childId: L, kind: "assignment", title: "Maquete do Sistema Solar", subject: "Ciências", date: d(1), time: "07:30", source: "fiap" },
    { id: id("se"), childId: B, kind: "exam", title: "Prova de Química", subject: "Ligações químicas", date: d(3), time: "10:00", source: "fiap" },
    { id: id("se"), childId: B, kind: "assignment", title: "Projeto de Python", subject: "Curso técnico", date: d(5), time: "19:00", source: "fiap" },
    { id: id("se"), childId: L, kind: "event", title: "Festa da primavera", subject: "Trazer prato doce", date: d(4), time: "14:00", source: "manual" },
    { id: id("se"), childId: T, kind: "event", title: "Feira de Ciências", subject: "Apresentação em grupo", date: d(6), time: "09:00", source: "fiap" },
    { id: id("se"), childId: L, kind: "event", title: "Aula de música", subject: "Levar a flauta", date: d(0), time: "14:00", source: "manual" },
  ];

  const ago = (min: number) => new Date(today.getTime() - min * 60000).toISOString();
  const notifications: AppNotification[] = [
    { id: id("n"), kind: "submitted", title: "4 tarefas aguardando você", body: "Lia, Theo e Bia enviaram tarefas para confirmar.", at: ago(20), read: false },
    { id: id("n"), kind: "school", title: "Prova de Matemática em 2 dias", body: "Theo · Frações. Que tal um plano de estudo?", at: ago(90), read: false, childId: T, refId: schoolEvents[0].id },
    { id: id("n"), kind: "redemption", title: "Bia trocou pontos", body: "Noite de jogos · combinar um dia com ela.", at: ago(60 * 20), read: true, childId: B },
    { id: id("n"), kind: "achievement", title: "Theo subiu de nível", body: "Organização: agora é \"Consigo sozinho\". Que tal deixar a mochila no modo \"Confio em você\"?", at: ago(60 * 26), read: true, childId: T },
    { id: id("n"), kind: "summary", title: "Resumo de ontem", body: "11 tarefas feitas, 1 pedido de ajuda, 2 eventos da escola nesta semana.", at: ago(60 * 14), read: true },
  ];

  const audit: AuditEntry[] = [
    { id: id("au"), guardianId: "g_marina", action: "Convidou Vó Célia como responsável", at: ago(60 * 30) },
    { id: id("au"), guardianId: "g_rafael", action: "Aprovou 3 tarefas em lote (Theo)", at: ago(60 * 22) },
    { id: id("au"), guardianId: "g_marina", action: "Criou a experiência \"Acampamento na sala\"", at: ago(60 * 48) },
    { id: id("au"), guardianId: "g_rafael", action: "Pareou o aparelho \"Celular da Bia\"", at: ago(60 * 72) },
  ];

  const skillXpBase: AppData["skillXpBase"] = {
    [L]: { sk_auto: 12, sk_org: 3, sk_study: 6, sk_home: 4, sk_leitura: 9 },
    [T]: { sk_auto: 20, sk_org: 14, sk_study: 11, sk_home: 7, sk_leitura: 2 },
    [B]: { sk_auto: 28, sk_org: 18, sk_study: 22, sk_home: 13, sk_leitura: 5 },
  };

  const preferences: AppData["preferences"] = {
    g_marina: { ...DEFAULT_PREFERENCES },
    g_rafael: { ...DEFAULT_PREFERENCES },
    [L]: { ...DEFAULT_PREFERENCES, fontLevel: 3, complexity: "simple" },
    [T]: { ...DEFAULT_PREFERENCES, reducedMotion: true, sounds: false },
    [B]: { ...DEFAULT_PREFERENCES, theme: "dark" },
  };

  return {
    family,
    guardians,
    children,
    skills,
    choiceGroups,
    templates,
    occurrences,
    approvals,
    points,
    experiences,
    redemptions,
    helpRequests: [],
    schoolEvents,
    notifications,
    audit,
    skillXpBase,
    preferences,
    guardianPin: "1234",
  };
}

/** Modelos prontos por faixa etária (inspirado em Joon/BusyKid; docs/02). */
export const TEMPLATE_LIBRARY: { age: string; items: { title: string; icon: IconName; category: TaskTemplate["category"]; points: number }[] }[] = [
  { age: "6–9 anos", items: [
    { title: "Guardar os brinquedos", icon: "ToyBrick", category: "home", points: 10 },
    { title: "Colocar a roupa no cesto", icon: "ShoppingBasket", category: "home", points: 5 },
    { title: "Escolher a roupa de amanhã", icon: "Shirt", category: "organization", points: 5 },
  ] },
  { age: "10–13 anos", items: [
    { title: "Preparar o próprio lanche", icon: "Sandwich", category: "self_care", points: 10 },
    { title: "Revisar a agenda da semana", icon: "CalendarDays", category: "organization", points: 10 },
    { title: "Alimentar o pet", icon: "Dog", category: "home", points: 10 },
  ] },
  { age: "14–18 anos", items: [
    { title: "Planejar a semana de estudos", icon: "Compass", category: "study", points: 20 },
    { title: "Cozinhar uma refeição simples", icon: "CookingPot", category: "family", points: 25 },
    { title: "Lavar e estender a própria roupa", icon: "WashingMachine", category: "home", points: 20 },
  ] },
];
