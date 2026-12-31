// Store do protótipo: substitui o backend (API NestJS) por estado local persistido.
// As regras vêm do pacote @app/domain — a mesma lógica que as RPCs vão aplicar.
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  type Account,
  type AppData,
  type AppNotification,
  type Child,
  type Experience,
  type IconName,
  type Preferences,
  type SchoolEvent,
  type SchoolEventKind,
  type SchoolSyncEntry,
  type TaskTemplate,
  addDays,
  adoptAccount,
  balance,
  canRedeem,
  createSeed,
  diffSchoolSync,
  hasEntryFor,
  isoDate,
  missingOccurrences,
  nextStatus,
  pruneToChildren,
  startNewDay,
  studyWeekdays,
  DEFAULT_PREFERENCES,
} from "@app/domain";

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;
const now = () => new Date().toISOString();

export interface AppState extends AppData {
  /** Último dia em que os dados foram preparados. */
  seedDate: string;
  currentGuardianId: string;
  activeChildId: string | null;
  /** Quantas vezes a FIAP School simulada já foi sincronizada (ver `simulatedSchool`). */
  fiapSyncs: number;

  reset: () => void;
  setActiveChild: (childId: string | null) => void;
  /** Conta vinda da API. `currentGuardianId` é nulo no aparelho da criança. */
  connectAccount: (account: Account, currentGuardianId: string | null) => void;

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
  updateChild: (id: string, patch: Partial<Omit<Child, "id" | "familyId">>) => void;
  removeChild: (id: string) => void;
  inviteGuardian: (email: string) => void;
  cancelInvite: (guardianId: string) => void;
  pairDevice: (childId: string) => string;
  unpairDevice: (childId: string) => void;
  addSchoolEvent: (e: Omit<SchoolEvent, "id">) => void;
  updateSchoolEvent: (id: string, patch: Partial<Omit<SchoolEvent, "id" | "childId" | "source">>) => void;
  removeSchoolEvent: (id: string) => void;
  syncFiapSchool: () => { created: number; updated: number; cancelled: number };
  createStudyPlan: (eventId: string) => boolean;
  markRead: (notificationId?: string) => void;
  setPreferences: (ownerId: string, prefs: Partial<Preferences>) => void;
}

/** Quem está "logado" na demo (id do seed em @app/domain). */
const DEMO_GUARDIAN = "g_marina";

function freshSeed() {
  const today = new Date();
  return { ...createSeed(today), seedDate: isoDate(today), fiapSyncs: 0 };
}

const SCHOOL_NOTICE: Record<SchoolEventKind, { created: string; moved: string; cancelled: string }> = {
  exam: { created: "Nova prova na agenda", moved: "Prova remarcada", cancelled: "Prova cancelada" },
  assignment: { created: "Nova entrega na agenda", moved: "Entrega remarcada", cancelled: "Entrega cancelada" },
  event: { created: "Novo evento na agenda", moved: "Evento remarcado", cancelled: "Evento cancelado" },
};
const dayMonth = (iso: string) => iso.slice(5).split("-").reverse().join("/");

/**
 * A FIAP School da demonstração, em três atos: a 1ª sincronização traz dois compromissos,
 * a 2ª remarca a prova e a 3ª cancela o trabalho. Da 4ª em diante, nada muda.
 */
function simulatedSchool(children: Child[], syncs: number): SchoolSyncEntry[] {
  const today = new Date();
  const [first, second = first] = children;
  return [
    { id: "se_fiap_por", childId: first.id, kind: "assignment", title: "Trabalho de Português", subject: "Leitura de fábulas", date: isoDate(addDays(today, 3)), time: "07:30", cancelled: syncs >= 2 },
    { id: "se_fiap_geo", childId: second.id, kind: "exam", title: "Prova de Geografia", subject: "Relevo brasileiro", date: isoDate(addDays(today, syncs >= 1 ? 7 : 5)), time: "08:00" },
  ];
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
        const fresh = missingOccurrences(t, get().occurrences, new Date()).map((o) => ({ ...o, id: uid("o") }));
        set((s) => ({ occurrences: [...s.occurrences, ...fresh] }));
      };

      /** Encerra o plano de estudo do compromisso. Devolve false se não havia plano valendo. */
      const endPlan = (event: SchoolEvent) => {
        const task = get().templates.find((t) => t.id === event.studyTaskId && !t.archived);
        if (task) get().archiveTemplate(task.id);
        return task !== undefined;
      };
      const dropEvent = (id: string) =>
        set((s) => ({
          schoolEvents: s.schoolEvents.filter((e) => e.id !== id),
          notifications: s.notifications.filter((n) => n.refId !== id),
        }));

      return {
        ...freshSeed(),
        currentGuardianId: DEMO_GUARDIAN,
        activeChildId: null,

        reset: () => set({ ...freshSeed(), currentGuardianId: DEMO_GUARDIAN, activeChildId: null }),
        setActiveChild: (childId) => set({ activeChildId: childId }),
        connectAccount: (account, currentGuardianId) =>
          set((s) => {
            const data = adoptAccount(s, account);
            const today = new Date();
            const sameDay = s.seedDate === isoDate(today);
            return {
              ...data,
              seedDate: isoDate(today),
              occurrences: sameDay ? data.occurrences : startNewDay(data.occurrences, data.templates, today, () => uid("o")),
              currentGuardianId: currentGuardianId ?? "",
              activeChildId: account.children.some((c) => c.id === s.activeChildId) ? s.activeChildId : null,
            };
          }),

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
        updateChild: (id, patch) => {
          set((s) => ({ children: s.children.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
          audit(`Alterou os dados de ${childName(id)}`);
        },
        removeChild: (id) => {
          const name = childName(id);
          set((s) => {
            const children = s.children.filter((c) => c.id !== id);
            return { ...pruneToChildren(s, new Set(children.map((c) => c.id))), children, activeChildId: s.activeChildId === id ? null : s.activeChildId };
          });
          audit(`Removeu ${name}`);
        },
        inviteGuardian: (email) => {
          set((s) => ({ guardians: [...s.guardians, { id: uid("g"), familyId: s.family.id, name: email, email, avatar: email.charAt(0).toUpperCase(), status: "invited" }] }));
          audit(`Convidou ${email} como responsável`);
        },
        cancelInvite: (guardianId) => {
          const invite = get().guardians.find((g) => g.id === guardianId && g.status === "invited");
          if (!invite) return;
          set((s) => ({ guardians: s.guardians.filter((g) => g.id !== guardianId) }));
          audit(`Cancelou o convite de ${invite.email}`);
        },
        pairDevice: (childId) => {
          const code = String(Math.floor(100000 + Math.random() * 900000));
          audit(`Gerou código de pareamento para ${childName(childId)}`);
          return code;
        },
        unpairDevice: (childId) => {
          set((s) => ({ children: s.children.map((c) => (c.id === childId ? { ...c, pairedDevice: undefined } : c)) }));
          audit(`Desconectou o aparelho de ${childName(childId)}`);
        },
        addSchoolEvent: (e) => {
          set((s) => ({ schoolEvents: [...s.schoolEvents, { ...e, id: uid("se") }] }));
          audit(`Adicionou "${e.title}" à agenda de ${childName(e.childId)}`);
        },
        updateSchoolEvent: (id, patch) => {
          const ev = get().schoolEvents.find((e) => e.id === id);
          if (!ev || ev.source === "fiap") return; // o que vem da escola é somente leitura
          set((s) => ({ schoolEvents: s.schoolEvents.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
          if ((patch.date && patch.date !== ev.date) || (patch.kind && patch.kind !== "exam")) endPlan(ev);
          audit(`Editou "${ev.title}" na agenda de ${childName(ev.childId)}`);
        },
        removeSchoolEvent: (id) => {
          const ev = get().schoolEvents.find((e) => e.id === id);
          if (!ev || ev.source === "fiap") return;
          endPlan(ev);
          dropEvent(id);
          audit(`Removeu "${ev.title}" da agenda de ${childName(ev.childId)}`);
        },
        syncFiapSchool: () => {
          const s = get();
          const { created, updated, cancelled } = diffSchoolSync(s.schoolEvents, simulatedSchool(s.children, s.fiapSyncs ?? 0), isoDate(new Date()));
          const changed = new Map(updated.map(({ after }) => [after.id, after]));
          set({
            fiapSyncs: (s.fiapSyncs ?? 0) + 1,
            schoolEvents: [...s.schoolEvents.map((e) => changed.get(e.id) ?? e), ...created],
          });
          for (const e of created) {
            notify({ kind: "school", title: SCHOOL_NOTICE[e.kind].created, body: `${childName(e.childId)} · ${e.title}`, childId: e.childId, refId: e.id });
          }
          for (const { before, after } of updated) {
            const planEnded = before.date !== after.date && endPlan(before);
            if (before.date === after.date && before.time === after.time) continue;
            notify({
              kind: "school",
              title: SCHOOL_NOTICE[after.kind].moved,
              body: `${childName(after.childId)} · ${after.title}: agora em ${dayMonth(after.date)} às ${after.time}.${planEnded ? " O plano de estudo terminou; dá para criar outro na agenda." : ""}`,
              childId: after.childId,
              refId: after.id,
            });
          }
          for (const e of cancelled) {
            endPlan(e);
            dropEvent(e.id);
            notify({ kind: "school", title: SCHOOL_NOTICE[e.kind].cancelled, body: `${childName(e.childId)} · ${e.title}, que seria em ${dayMonth(e.date)}, saiu da agenda.`, childId: e.childId });
          }
          return { created: created.length, updated: updated.length, cancelled: cancelled.length };
        },
        createStudyPlan: (eventId) => {
          const ev = get().schoolEvents.find((e) => e.id === eventId);
          const today = isoDate(new Date());
          if (!ev || ev.kind !== "exam" || ev.date <= today) return false;
          get().upsertTemplate({
            title: `Estudar: ${ev.title}`,
            icon: "Brain",
            category: "study",
            steps: [
              { id: "s1", label: "Ler o resumo da matéria" },
              { id: "s2", label: "Fazer 5 exercícios" },
              { id: "s3", label: "Explicar para alguém em voz alta" },
            ],
            weekdays: studyWeekdays(today, ev.date),
            period: "afternoon",
            time: "17:30",
            estimatedMinutes: 20,
            confirmationLevel: "auto",
            points: 15,
            skillId: "sk_estudo",
            childIds: [ev.childId],
          });
          const studyTaskId = get().templates.at(-1)!.id; // upsertTemplate acrescenta no fim
          set((s) => ({ schoolEvents: s.schoolEvents.map((e) => (e.id === eventId ? { ...e, studyTaskId } : e)) }));
          return true;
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
      // Os de uma conta real ficam; `connectAccount` cuida da virada do dia.
      merge: (persisted, current) => {
        const p = persisted as Partial<AppState> | undefined;
        const isDemo = p?.family?.id === current.family.id;
        if (!p || (isDemo && p.seedDate !== current.seedDate)) return current;
        return { ...current, ...p };
      },
    },
  ),
);
