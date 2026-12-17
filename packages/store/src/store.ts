// Store do protótipo: substitui o backend (API NestJS) por estado local persistido.
// As regras vêm do pacote @app/domain — a mesma lógica que as RPCs vão aplicar.
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  type AppData,
  type AppNotification,
  type Child,
  type Experience,
  type IconName,
  type Preferences,
  type SchoolEvent,
  type TaskTemplate,
  addDays,
  balance,
  canRedeem,
  createSeed,
  hasEntryFor,
  isoDate,
  nextStatus,
  startOfWeek,
  DEFAULT_PREFERENCES,
} from "@app/domain";

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;
const now = () => new Date().toISOString();

export interface AppState extends AppData {
  seedDate: string;
  currentGuardianId: string;
  activeChildId: string | null;

  reset: () => void;
  setActiveChild: (childId: string | null) => void;

  // Criança
  startTask: (occId: string) => void;
  toggleStep: (occId: string, stepId: string) => void;
  finishTask: (occId: string, evidence?: string) => "completed" | "submitted";
  chooseOption: (occId: string) => void;
  moveOrder: (occId: string, direction: -1 | 1) => void;
  requestHelp: (occId: string) => void;
  redeem: (experienceId: string, childId: string) => boolean;
  suggestExperience: (childId: string, title: string, icon: IconName) => void;

  // Pais
  approve: (occIds: string[]) => void;
  sendBack: (occId: string, note: string) => void;
  acknowledgeHelp: (helpId: string) => void;
  upsertTemplate: (t: Omit<TaskTemplate, "id" | "familyId"> & { id?: string }) => void;
  archiveTemplate: (templateId: string) => void;
  upsertExperience: (e: Omit<Experience, "id" | "familyId"> & { id?: string }) => void;
  deleteExperience: (experienceId: string) => void;
  fulfillRedemption: (redemptionId: string) => void;
  addChild: (c: Omit<Child, "id" | "familyId">) => void;
  inviteGuardian: (name: string, email: string) => void;
  pairDevice: (childId: string) => string;
  addSchoolEvent: (e: Omit<SchoolEvent, "id">) => void;
  updateSchoolEvent: (id: string, patch: Partial<Omit<SchoolEvent, "id" | "childId" | "source">>) => void;
  removeSchoolEvent: (id: string) => void;
  syncFiapSchool: () => number;
  createStudyPlan: (eventId: string) => void;
  markRead: (notificationId?: string) => void;
  setPreferences: (ownerId: string, prefs: Partial<Preferences>) => void;
}

function freshSeed() {
  const today = new Date();
  return { ...createSeed(today), seedDate: isoDate(today) };
}

/**
 * Onde o estado é salvo depende da plataforma (localStorage na Web, SQLite/kv no celular).
 * Cada app chama `connectStorage` uma vez, na inicialização.
 */
let backing: StateStorage | null = null;
const lazyStorage: StateStorage = {
  getItem: (name) => backing?.getItem(name) ?? null,
  setItem: (name, value) => backing?.setItem(name, value),
  removeItem: (name) => backing?.removeItem(name),
};

export function connectStorage(storage: StateStorage) {
  backing = storage;
  return useApp.persist.rehydrate();
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => {
      const notify = (n: Omit<AppNotification, "id" | "at" | "read">) =>
        set((s) => ({ notifications: [{ ...n, id: uid("n"), at: now(), read: false }, ...s.notifications] }));
      const audit = (action: string) =>
        set((s) => ({ audit: [{ id: uid("au"), guardianId: s.currentGuardianId, action, at: now() }, ...s.audit] }));
      const childName = (id: string) => get().children.find((c) => c.id === id)?.name ?? "";
      const templateOf = (occId: string) => {
        const o = get().occurrences.find((x) => x.id === occId)!;
        return { o, t: get().templates.find((x) => x.id === o.templateId)! };
      };
      const creditPoints = (occId: string) => {
        const { o, t } = templateOf(occId);
        if (hasEntryFor(get().points, occId)) return; // R4: nunca credita em dobro
        set((s) => ({
          points: [...s.points, { id: uid("p"), childId: o.childId, amount: t.points, reason: "task", refId: occId, createdBy: s.currentGuardianId, at: now() }],
        }));
      };
      const patchOcc = (occId: string, patch: Partial<AppData["occurrences"][number]>) =>
        set((s) => ({ occurrences: s.occurrences.map((o) => (o.id === occId ? { ...o, ...patch } : o)) }));

      /** Gera ocorrências de hoje até domingo para um modelo novo/editado. */
      const materialize = (t: TaskTemplate) => {
        const today = new Date();
        const end = addDays(startOfWeek(today), 6);
        const fresh: AppData["occurrences"] = [];
        for (let d = new Date(today); d <= end; d = addDays(d, 1)) {
          const date = isoDate(d);
          if (!t.weekdays.includes(d.getDay() as never)) continue;
          for (const childId of t.childIds) {
            const exists = get().occurrences.some((o) => o.templateId === t.id && o.childId === childId && o.date === date);
            if (!exists) fresh.push({ id: uid("o"), templateId: t.id, childId, date, status: "scheduled" as const, completedSteps: [] });
          }
        }
        set((s) => ({ occurrences: [...s.occurrences, ...fresh] }));
      };

      return {
        ...freshSeed(),
        currentGuardianId: "g_marina",
        activeChildId: null,

        reset: () => set({ ...freshSeed(), activeChildId: null }),
        setActiveChild: (childId) => set({ activeChildId: childId }),

        startTask: (occId) => {
          const { o } = templateOf(occId);
          if (o.status === "scheduled") patchOcc(occId, { status: nextStatus(o.status, "start"), startedAt: now() });
          if (o.status === "try_again") patchOcc(occId, { status: nextStatus(o.status, "retry"), completedSteps: [] });
          if (o.status === "paused") patchOcc(occId, { status: nextStatus(o.status, "resume") });
        },
        toggleStep: (occId, stepId) => {
          const { o } = templateOf(occId);
          const done = o.completedSteps.includes(stepId);
          patchOcc(occId, { completedSteps: done ? o.completedSteps.filter((s) => s !== stepId) : [...o.completedSteps, stepId] });
        },
        finishTask: (occId, evidence) => {
          const { o, t } = templateOf(occId);
          const from = o.status === "scheduled" ? "in_progress" : o.status === "paused" ? "in_progress" : o.status;
          const to = nextStatus(from, "finish", t.confirmationLevel) as "completed" | "submitted";
          patchOcc(occId, { status: to, submittedAt: now(), evidence, completedSteps: t.steps.map((s) => s.id) });
          if (to === "completed") creditPoints(occId);
          else notify({ kind: "submitted", title: `${childName(o.childId)} enviou "${t.title}"`, body: "Toque para confirmar na fila.", childId: o.childId });
          return to;
        },
        chooseOption: (occId) => {
          const { o, t } = templateOf(occId);
          const siblings = get().occurrences.filter((x) => {
            const xt = get().templates.find((tt) => tt.id === x.templateId);
            return x.childId === o.childId && x.date === o.date && xt?.choiceGroupId === t.choiceGroupId && x.id !== occId;
          });
          set((s) => ({
            occurrences: s.occurrences.map((x) =>
              siblings.some((sb) => sb.id === x.id) ? { ...x, status: "missed" } : x.id === occId ? { ...x, order: x.order } : x,
            ),
          }));
        },
        moveOrder: (occId, direction) => {
          const { o, t } = templateOf(occId);
          const s = get();
          const list = s.occurrences
            .filter((x) => x.childId === o.childId && x.date === o.date)
            .map((x) => ({ x, t: s.templates.find((tt) => tt.id === x.templateId)! }))
            .filter(({ t: tt }) => tt.period === t.period)
            .sort((a, b) => (a.x.order ?? 99) - (b.x.order ?? 99) || a.t.time.localeCompare(b.t.time));
          const idx = list.findIndex((i) => i.x.id === occId);
          const target = idx + direction;
          if (target < 0 || target >= list.length) return;
          [list[idx], list[target]] = [list[target], list[idx]];
          const orders = new Map(list.map((i, n) => [i.x.id, n]));
          set((st) => ({ occurrences: st.occurrences.map((x) => (orders.has(x.id) ? { ...x, order: orders.get(x.id) } : x)) }));
        },
        requestHelp: (occId) => {
          const { o, t } = templateOf(occId);
          set((s) => ({ helpRequests: [...s.helpRequests, { id: uid("h"), occurrenceId: occId, childId: o.childId, at: now() }] }));
          notify({ kind: "help", title: `${childName(o.childId)} pediu ajuda`, body: `Em "${t.title}". Sem pressa: é só um aviso.`, childId: o.childId });
        },
        redeem: (experienceId, childId) => {
          const s = get();
          const exp = s.experiences.find((e) => e.id === experienceId)!;
          if (!canRedeem(balance(s.points, childId), exp.cost)) return false; // R2
          const rid = uid("r");
          set((st) => ({
            redemptions: [...st.redemptions, { id: rid, experienceId, childId, status: "pending", at: now() }],
            points: [...st.points, { id: uid("p"), childId, amount: -exp.cost, reason: "redemption", refId: rid, createdBy: childId, at: now() }],
          }));
          notify({ kind: "redemption", title: `${childName(childId)} trocou pontos`, body: `${exp.title} · combinar um dia.`, childId });
          return true;
        },
        suggestExperience: (childId, title, icon) => {
          set((s) => ({ experiences: [...s.experiences, { id: uid("e"), familyId: s.family.id, title, icon, cost: 0, status: "suggested", suggestedByChildId: childId }] }));
          notify({ kind: "redemption", title: `${childName(childId)} sugeriu uma experiência`, body: `"${title}". Defina um valor em pontos para liberar.`, childId });
        },

        approve: (occIds) => {
          const s = get();
          const valid = occIds.filter((id) => s.occurrences.find((o) => o.id === id)?.status === "submitted");
          set((st) => ({
            occurrences: st.occurrences.map((o) => (valid.includes(o.id) ? { ...o, status: nextStatus(o.status, "approve") } : o)),
            approvals: [...st.approvals, ...valid.map((occurrenceId) => ({ id: uid("a"), occurrenceId, guardianId: st.currentGuardianId, decision: "approved" as const, at: now() }))],
          }));
          valid.forEach(creditPoints);
          if (valid.length > 1) audit(`Aprovou ${valid.length} tarefas em lote`);
          else if (valid.length === 1) audit(`Aprovou "${templateOf(valid[0]).t.title}" (${childName(templateOf(valid[0]).o.childId)})`);
        },
        sendBack: (occId, note) => {
          const { o, t } = templateOf(occId);
          patchOcc(occId, { status: nextStatus(o.status, "send_back"), note });
          set((s) => ({ approvals: [...s.approvals, { id: uid("a"), occurrenceId: occId, guardianId: s.currentGuardianId, decision: "try_again", note, at: now() }] }));
          audit(`Pediu para tentar de novo "${t.title}" (${childName(o.childId)})`);
        },
        acknowledgeHelp: (helpId) =>
          set((s) => ({ helpRequests: s.helpRequests.map((h) => (h.id === helpId ? { ...h, acknowledgedBy: s.currentGuardianId } : h)) })),
        upsertTemplate: (input) => {
          const s = get();
          if (input.id) {
            const updated = { ...s.templates.find((t) => t.id === input.id)!, ...input } as TaskTemplate;
            set({ templates: s.templates.map((t) => (t.id === input.id ? updated : t)) });
            materialize(updated);
            audit(`Editou a tarefa "${input.title}"`);
          } else {
            const created: TaskTemplate = { ...input, id: uid("t"), familyId: s.family.id };
            set({ templates: [...s.templates, created] });
            materialize(created);
            audit(`Criou a tarefa "${input.title}"`);
          }
        },
        archiveTemplate: (templateId) => {
          const t = get().templates.find((x) => x.id === templateId);
          set((s) => ({ templates: s.templates.map((x) => (x.id === templateId ? { ...x, archived: true } : x)) }));
          if (t) audit(`Arquivou a tarefa "${t.title}"`);
        },
        upsertExperience: (input) => {
          const s = get();
          if (input.id) set({ experiences: s.experiences.map((e) => (e.id === input.id ? { ...e, ...input } : e)) });
          else set({ experiences: [...s.experiences, { ...input, id: uid("e"), familyId: s.family.id }] });
          audit(`${input.id ? "Editou" : "Criou"} a experiência "${input.title}"`);
        },
        deleteExperience: (experienceId) => set((s) => ({ experiences: s.experiences.filter((e) => e.id !== experienceId) })),
        fulfillRedemption: (redemptionId) =>
          set((s) => ({ redemptions: s.redemptions.map((r) => (r.id === redemptionId ? { ...r, status: "fulfilled" } : r)) })),
        addChild: (c) => {
          const s = get();
          const childId = uid("c");
          set({
            children: [...s.children, { ...c, id: childId, familyId: s.family.id }],
            preferences: { ...s.preferences, [childId]: { ...DEFAULT_PREFERENCES } },
            skillXpBase: { ...s.skillXpBase, [childId]: {} },
          });
          audit(`Cadastrou ${c.name}`);
        },
        inviteGuardian: (name, email) => {
          set((s) => ({ guardians: [...s.guardians, { id: uid("g"), familyId: s.family.id, name, email, avatar: name.trim().charAt(0).toUpperCase(), status: "invited" }] }));
          audit(`Convidou ${name} como responsável`);
          notify({ kind: "invite", title: "Convite enviado", body: `${name} vai receber um e-mail em ${email}.` });
        },
        pairDevice: (childId) => {
          const code = String(Math.floor(100000 + Math.random() * 900000));
          audit(`Gerou código de pareamento para ${childName(childId)}`);
          return code;
        },
        addSchoolEvent: (e) => {
          set((s) => ({ schoolEvents: [...s.schoolEvents, { ...e, id: uid("se") }] }));
          audit(`Adicionou "${e.title}" à agenda de ${childName(e.childId)}`);
        },
        updateSchoolEvent: (id, patch) => {
          const ev = get().schoolEvents.find((e) => e.id === id);
          if (!ev || ev.source === "fiap") return; // o que vem da escola é somente leitura
          set((s) => ({ schoolEvents: s.schoolEvents.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
          audit(`Editou "${ev.title}" na agenda de ${childName(ev.childId)}`);
        },
        removeSchoolEvent: (id) => {
          const ev = get().schoolEvents.find((e) => e.id === id);
          if (!ev || ev.source === "fiap") return;
          set((s) => ({ schoolEvents: s.schoolEvents.filter((e) => e.id !== id) }));
          audit(`Removeu "${ev.title}" da agenda de ${childName(ev.childId)}`);
        },
        syncFiapSchool: () => {
          const today = new Date();
          const s = get();
          const candidates: SchoolEvent[] = [
            { id: uid("se"), childId: s.children[0].id, kind: "assignment", title: "Trabalho de Português", subject: "Leitura de fábulas", date: isoDate(addDays(today, 3)), time: "07:30", source: "fiap" },
            { id: uid("se"), childId: s.children[1]?.id ?? s.children[0].id, kind: "exam", title: "Prova de Geografia", subject: "Relevo brasileiro", date: isoDate(addDays(today, 5)), time: "08:00", source: "fiap" },
          ];
          const incoming = candidates.filter((e) => !s.schoolEvents.some((x) => x.title === e.title && x.childId === e.childId));
          set({ schoolEvents: [...s.schoolEvents, ...incoming] });
          incoming.forEach((e) => notify({ kind: "school", title: `Nova ${e.kind} na agenda`, body: `${childName(e.childId)} · ${e.title}`, childId: e.childId }));
          return incoming.length;
        },
        createStudyPlan: (eventId) => {
          const ev = get().schoolEvents.find((e) => e.id === eventId);
          if (!ev) return;
          get().upsertTemplate({
            title: `Estudar: ${ev.title}`,
            icon: "Brain",
            category: "study",
            steps: [
              { id: "s1", label: "Ler o resumo da matéria" },
              { id: "s2", label: "Fazer 5 exercícios" },
              { id: "s3", label: "Explicar para alguém em voz alta" },
            ],
            weekdays: [0, 1, 2, 3, 4, 5, 6],
            period: "afternoon",
            time: "17:30",
            estimatedMinutes: 20,
            confirmationLevel: "auto",
            points: 15,
            skillId: "sk_estudo",
            childIds: [ev.childId],
          });
        },
        markRead: (notificationId) =>
          set((s) => ({ notifications: s.notifications.map((n) => (!notificationId || n.id === notificationId ? { ...n, read: true } : n)) })),
        setPreferences: (ownerId, prefs) =>
          set((s) => ({ preferences: { ...s.preferences, [ownerId]: { ...(s.preferences[ownerId] ?? DEFAULT_PREFERENCES), ...prefs } } })),
      };
    },
    {
      name: "autonominhos-prototype-v4",
      storage: createJSONStorage(() => lazyStorage),
      skipHydration: true,
      version: 1,
      // Dados de exemplo são relativos a "hoje": num novo dia, recomeça a demo.
      merge: (persisted, current) => {
        const p = persisted as Partial<AppState> | undefined;
        if (!p || p.seedDate !== isoDate(new Date())) return current;
        return { ...current, ...p };
      },
    },
  ),
);
