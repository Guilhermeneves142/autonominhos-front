"use client";

import { useMemo, useState } from "react";
import { Archive, ArrowDown, ArrowUp, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  CATEGORY_LABEL,
  CONFIRMATION_LABEL,
  PERIODS,
  TEMPLATE_LIBRARY,
  type Category,
  type ConfirmationLevel,
  type CreateTaskInput,
  type Period,
  type Weekday,
} from "@app/application";
import { ChildAvatar, ChildFilter, IconPicker, PageHeader } from "@/components/app/bits";
import { AppIcon, IconTile } from "@/components/app/icon";
import { OptionCards } from "@/components/app/option-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useApp } from "@/lib/store";
import { useCreateTask } from "@/features/tasks/use-create-task";
import { useUpdateTask } from "@/features/tasks/use-update-task";
import { useArchiveTask } from "@/features/tasks/use-archive-task";
import { useChildren } from "@/features/tasks/use-children";
import { useChoiceGroups } from "@/features/tasks/use-choice-groups";
import { useTasks } from "@/features/tasks/use-tasks";
import { cn } from "@/lib/utils";

type Draft = CreateTaskInput & { id?: string };

const WEEKDAY_LABEL = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const emptyDraft = (childIds: string[]): Draft => ({
  title: "",
  icon: "ToyBrick",
  category: "home",
  steps: [],
  weekdays: [1, 2, 3, 4, 5],
  period: "afternoon",
  time: "16:00",
  estimatedMinutes: 10,
  confirmationLevel: "guardian",
  points: 10,
  skillId: "sk_casa",
  childIds,
});

function TaskForm({ draft, setDraft }: { draft: Draft; setDraft: (d: Draft) => void }) {
  const children = useChildren().data ?? [];
  const skills = useApp((s) => s.skills);
  const allTasksQuery = useTasks("todos");
  const localTasks = useApp((s) => s.templates);
  const allTasks = allTasksQuery.data ?? localTasks;
  const groupsQuery = useChoiceGroups();
  const groups = groupsQuery.data ?? [];
  const [newStep, setNewStep] = useState("");
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-1.5">
        <Label htmlFor="titulo">Título</Label>
        <Input id="titulo" value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="Ex.: Guardar os brinquedos" />
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Ícone</legend>
        <IconPicker value={draft.icon} onChange={(v) => set("icon", v)} />
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Para quem</legend>
        <div className="flex flex-wrap gap-2">
          {children.map((c) => (
            <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 px-3 has-data-checked:border-primary has-data-checked:bg-secondary">
              <Checkbox
                checked={draft.childIds.includes(c.id)}
                onCheckedChange={(v) => set("childIds", v ? [...draft.childIds, c.id] : draft.childIds.filter((x) => x !== c.id))}
              />
              <ChildAvatar child={c} size="sm" /> {c.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Categoria</legend>
        <OptionCards
          label="Categoria"
          columns={3}
          value={draft.category}
          onChange={(v) => set("category", v as Category)}
          options={(Object.keys(CATEGORY_LABEL) as Category[]).map((k) => ({ value: k, label: CATEGORY_LABEL[k].label, icon: <AppIcon name={CATEGORY_LABEL[k].icon} /> }))}
        />
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Período e horário</legend>
        <OptionCards
          label="Período"
          columns={3}
          value={draft.period}
          onChange={(v) => set("period", v as Period)}
          options={PERIODS.map((p) => ({ value: p.id, label: p.label, icon: <AppIcon name={p.icon} /> }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="hora">Horário</Label>
            <Input id="hora" type="time" value={draft.time} onChange={(e) => set("time", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="duracao">Duração (min)</Label>
            <Input id="duracao" type="number" min={1} value={draft.estimatedMinutes} onChange={(e) => set("estimatedMinutes", Number(e.target.value))} />
          </div>
        </div>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Recorrência</legend>
        <div className="flex flex-wrap gap-1.5">
          {WEEKDAY_LABEL.map((w, i) => {
            const on = draft.weekdays.includes(i as Weekday);
            return (
              <button
                key={w}
                type="button"
                aria-pressed={on}
                onClick={() => set("weekdays", on ? draft.weekdays.filter((d) => d !== i) : [...draft.weekdays, i as Weekday].sort())}
                className={cn("size-12 rounded-xl border-2 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50", on ? "border-primary bg-primary text-primary-foreground" : "border-border")}
              >
                {w}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Etapas (opcional)</legend>
        <ol className="flex flex-col gap-1.5">
          {draft.steps.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2 rounded-xl border p-2">
              <span className="w-6 text-center font-bold text-muted-foreground">{i + 1}</span>
              <span className="flex-1">{s.label}</span>
              <Button variant="ghost" size="icon" aria-label="Subir etapa" disabled={i === 0}
                onClick={() => { const st = [...draft.steps]; [st[i - 1], st[i]] = [st[i], st[i - 1]]; set("steps", st); }}>
                <ArrowUp />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Descer etapa" disabled={i === draft.steps.length - 1}
                onClick={() => { const st = [...draft.steps]; [st[i + 1], st[i]] = [st[i], st[i + 1]]; set("steps", st); }}>
                <ArrowDown />
              </Button>
              <Button variant="ghost" size="icon" aria-label={`Remover etapa ${s.label}`} onClick={() => set("steps", draft.steps.filter((x) => x.id !== s.id))}>
                <Trash2 />
              </Button>
            </li>
          ))}
        </ol>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newStep.trim()) return;
            set("steps", [...draft.steps, { id: `s${Date.now()}`, label: newStep.trim() }]);
            setNewStep("");
          }}
        >
          <Input value={newStep} onChange={(e) => setNewStep(e.target.value)} placeholder="Nova etapa" aria-label="Nova etapa" />
          <Button type="submit" variant="outline"><Plus /> Adicionar</Button>
        </form>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Nível de confirmação</legend>
        <OptionCards
          label="Nível de confirmação"
          columns={3}
          value={draft.confirmationLevel}
          onChange={(v) => set("confirmationLevel", v as ConfirmationLevel)}
          options={(Object.keys(CONFIRMATION_LABEL) as ConfirmationLevel[]).map((k) => ({ value: k, label: CONFIRMATION_LABEL[k].label, hint: CONFIRMATION_LABEL[k].hint }))}
        />
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="pontos">Quanto vale (pontos)</Label>
          <Input id="pontos" type="number" min={0} step={5} value={draft.points} onChange={(e) => set("points", Number(e.target.value))} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="habilidade">Habilidade que desenvolve</Label>
          <select
            id="habilidade"
            value={draft.skillId}
            onChange={(e) => set("skillId", e.target.value)}
            className="h-11 rounded-xl border-2 border-input bg-card px-3 outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
          >
            {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="escolha">Eu escolho (opcional)</Label>
        <select
          id="escolha"
          value={draft.choiceGroupId ?? ""}
          onChange={(e) => set("choiceGroupId", e.target.value || undefined)}
          className="h-11 rounded-xl border-2 border-input bg-card px-3 outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
        >
          <option value="">Tarefa fixa</option>
          {groups.map((g) => {
            const templateIds = g.templateIds ?? allTasks.filter((task) => task.choiceGroupId === g.id).map((task) => task.id);
            const taskNames = templateIds
              .map((id) => allTasks.find((task) => task.id === id)?.title)
              .filter((title): title is string => Boolean(title));
            return <option key={g.id} value={g.id}>Faz parte de: {g.title}{taskNames.length ? ` — ${taskNames.join(", ")}` : ""}</option>;
          })}
        </select>
        {groupsQuery.isError && <p role="alert" className="text-sm text-destructive">{groupsQuery.error instanceof Error ? groupsQuery.error.message : "Não foi possível carregar os grupos."}</p>}
        <p className="text-xs text-muted-foreground">Tarefas do mesmo grupo aparecem como opções: a criança escolhe 1 de até 3.</p>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const templates = useApp((s) => s.templates);
  const childrenQuery = useChildren();
  const children = childrenQuery.data ?? [];
  const skills = useApp((s) => s.skills);
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const archiveTask = useArchiveTask();
  const [childFilter, setChildFilter] = useState("todos");
  const [draft, setDraft] = useState<Draft | null>(null);
  const tasksQuery = useTasks(childFilter);
  const taskTemplates = tasksQuery.data ?? templates;

  const active = useMemo(
    () => taskTemplates.filter((t) => !t.archived && (childFilter === "todos" || t.childIds.includes(childFilter))),
    [taskTemplates, childFilter],
  );

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim()) return toast.error("Dê um título para a tarefa");
    if (draft.childIds.length === 0) return toast.error("Escolha pelo menos uma criança");
    if (draft.weekdays.length === 0) return toast.error("Escolha pelo menos um dia da semana");
    try {
      if (draft.id) {
        await updateTask.mutateAsync({ ...draft, title: draft.title.trim() });
      } else {
        await createTask.mutateAsync({ ...draft, title: draft.title.trim() });

      }
      toast.success(draft.id ? "Tarefa atualizada" : "Tarefa criada e já está na rotina");
      setDraft(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar a tarefa");
    }
  };

  const archive = async (id: string, title: string) => {
    try {
      await archiveTask.mutateAsync(id);
      toast(`"${title}" arquivada`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível arquivar a tarefa");
    }
  };

  return (
    <>
      <PageHeader
        title="Tarefas"
        description="Cadastre a rotina: ícone, etapas, recorrência, horário, quanto vale e como será confirmada."
        actions={
          <Button size="lg" onClick={() => setDraft(emptyDraft(childFilter === "todos" ? children.map((c) => c.id) : [childFilter]))}>
            <Plus /> Nova tarefa
          </Button>
        }
      />

      <div className="mb-6">
        <ChildFilter value={childFilter} onChange={setChildFilter} kids={children} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-6">
          {tasksQuery.isPending && <p className="text-muted-foreground">Carregando tarefas…</p>}
          {tasksQuery.isError && <p role="alert" className="text-destructive">{tasksQuery.error instanceof Error ? tasksQuery.error.message : "Não foi possível carregar as tarefas."}</p>}
          {childrenQuery.isError && <p role="alert" className="text-destructive">{childrenQuery.error instanceof Error ? childrenQuery.error.message : "Não foi possível carregar as crianças."}</p>}
          {PERIODS.map((p) => {
            const list = active.filter((t) => t.period === p.id).sort((a, b) => a.time.localeCompare(b.time));
            if (!list.length) return null;
            return (
              <section key={p.id} aria-labelledby={`p-${p.id}`}>
                <h2 id={`p-${p.id}`} className="mb-3 flex items-center gap-2 text-xl font-extrabold">
                  <AppIcon name={p.icon} className="size-5" /> {p.label}
                </h2>
                <ul className="flex flex-col gap-2">
                  {list.map((t) => (
                    <li key={t.id}>
                      <Card size="sm">
                        <CardContent className="flex flex-wrap items-center gap-3">
                          <IconTile name={t.icon} />
                          <div className="min-w-48 flex-1">
                            <p className="font-bold">{t.title}</p>
                            <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                              {t.time} · {t.weekdays.length === 7 ? "todo dia" : t.weekdays.map((d) => WEEKDAY_LABEL[d]).join(", ")}
                              {t.steps.length > 0 && <> · {t.steps.length} etapas</>}
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              <Badge variant="secondary">+{t.points} pts</Badge>
                              <Badge variant="outline">{CONFIRMATION_LABEL[t.confirmationLevel].label}</Badge>
                              <Badge variant="outline">{skills.find((s) => s.id === t.skillId)?.name}</Badge>
                              {t.choiceGroupId && <Badge>Eu escolho</Badge>}
                            </div>
                          </div>
                          <div className="flex -space-x-1.5">
                            {t.childIds.map((id) => {
                              const c = children.find((x) => x.id === id);
                              return c ? <ChildAvatar key={id} child={c} size="sm" /> : null;
                            })}
                          </div>
                          <Button variant="ghost" size="icon" aria-label={`Editar ${t.title}`} onClick={() => setDraft({ ...t })}>
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Arquivar ${t.title}`}
                            onClick={() => void archive(t.id, t.title)}
                          >
                            <Archive />
                          </Button>
                        </CardContent>
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <aside aria-labelledby="modelos">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <h2 id="modelos" className="flex items-center gap-2 text-lg font-extrabold">
                <Sparkles className="size-5" aria-hidden /> Modelos por idade
              </h2>
              {TEMPLATE_LIBRARY.map((group) => (
                <div key={group.age}>
                  <p className="eyebrow mb-1.5 text-leaf">{group.age}</p>
                  <ul className="flex flex-col gap-1">
                    {group.items.map((item) => (
                      <li key={item.title}>
                        <button
                          type="button"
                          className="flex min-h-12 w-full items-center gap-2.5 rounded-xl px-2 text-left hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/40 outline-none"
                          onClick={() =>
                            setDraft({ ...emptyDraft(childFilter === "todos" ? [] : [childFilter]), title: item.title, icon: item.icon, category: item.category, points: item.points })
                          }
                        >
                          <IconTile name={item.icon} size="sm" />
                          <span className="flex-1 text-sm font-semibold">{item.title}</span>
                          <Plus className="size-4 text-muted-foreground" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>

      <Sheet open={draft !== null} onOpenChange={(o) => !o && setDraft(null)}>
        <SheetContent side="right" className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
          <SheetHeader>
            <SheetTitle className="text-xl font-extrabold">{draft?.id ? "Editar tarefa" : "Nova tarefa"}</SheetTitle>
            <SheetDescription>Tudo o que a criança vai ver na tarefa guiada.</SheetDescription>
          </SheetHeader>
          <div className="px-4">{draft && <TaskForm draft={draft} setDraft={setDraft} />}</div>
          <SheetFooter className="flex-row justify-end">
            <Button variant="outline" onClick={() => setDraft(null)}>Cancelar</Button>
            <Button onClick={save}>Salvar tarefa</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}





