"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BellRing, CalendarDays, CalendarX2, Check, ChevronDown, Pencil, Plus, RefreshCw, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { SCHOOL_KIND_LABEL, type SchoolEventKind } from "@app/domain";
import { ChildAvatar, ChildFilter, EmptyState, PageHeader } from "@/components/app/bits";
import { AppIcon, IconTile } from "@/components/app/icon";
import { OptionCards } from "@/components/app/option-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HOMEWORK_DAYS, lastAgendaDay, useAgenda, windowsFor } from "@/lib/data/agenda";
import { formatDay, todayIso, whenLabel } from "@/lib/selectors";
import { cn } from "@/lib/utils";

const AGENDA_PATH = "/parents/agenda";
const shortDay = (iso: string) => iso.split("-").reverse().join("/");

// Ler `?event=` exige Suspense na geração estática do Next.
export default function AgendaPage() {
  return (
    <Suspense>
      <Agenda />
    </Suspense>
  );
}

function Agenda() {
  const router = useRouter();
  /** Compromisso do aviso que trouxe a pessoa até aqui. */
  const focusId = useSearchParams().get("event");
  const [windows, setWindows] = useState(1);
  const [childFilter, setChildFilter] = useState("todos");
  const [showTasks, setShowTasks] = useState(false);
  const [form, setForm] = useState<null | { id?: string; childId: string; kind: SchoolEventKind; title: string; subject: string; date: string; time: string }>(null);
  const [removing, setRemoving] = useState<null | { id: string; title: string; planned: boolean }>(null);

  const { children, events, homework, loading, error, syncing, until, canExtend, extending, focus, hasPlan, sync, add, update, remove, createStudyPlan } =
    useAgenda({ windows, showHomework: showTasks, focusId });

  const focusReady = !loading && focus ? focus.id : null;
  useEffect(() => {
    if (!focusReady) return;
    const row = document.getElementById(`event-${focusReady}`);
    row?.scrollIntoView({ block: "center" });
    row?.focus({ preventScroll: true });
  }, [focusReady]);

  const openForm = () => {
    const childId = children.some((c) => c.id === childFilter) ? childFilter : children[0].id;
    setForm({ childId, kind: "exam", title: "", subject: "", date: todayIso(), time: "08:00" });
  };

  const save = async () => {
    if (!form?.title.trim()) return toast.error("Dê um título");
    const { id, childId, ...fields } = form;
    const before = events.find((e) => e.id === id);
    const moved = before?.date !== fields.date;
    // Fora desse intervalo o compromisso seria salvo e não apareceria.
    if (moved && (fields.date < todayIso() || fields.date > lastAgendaDay())) {
      return toast.error(`Escolha uma data entre hoje e ${shortDay(lastAgendaDay())}`);
    }
    const planEnded = before !== undefined && hasPlan(before) && (moved || fields.kind !== "exam");
    if (!(await (id ? update(id, fields) : add({ childId, ...fields })))) return;
    setWindows((w) => Math.max(w, windowsFor(fields.date)));
    toast.success(
      !id
        ? "Adicionado à linha do tempo"
        : planEnded
          ? "Compromisso atualizado. O plano de estudo terminou; dá para criar outro."
          : "Compromisso atualizado",
    );
    setForm(null);
  };

  const matchChild = (id: string) => childFilter === "todos" || childFilter === id;
  const visibleEvents = events.filter((e) => matchChild(e.childId));
  const visibleTasks = homework.filter((t) => matchChild(t.childId));
  const days = [...new Set([...visibleEvents, ...visibleTasks].map((item) => item.date))].sort();
  const filteredChild = children.find((c) => c.id === childFilter);

  return (
    <>
      <PageHeader
        title="Agenda escolar"
        description="Provas, entregas e eventos da escola na mesma linha do tempo das tarefas de casa."
        actions={
          <>
            <Button
              variant="outline"
              size="lg"
              disabled={syncing}
              onClick={sync}
            >
              <RefreshCw className={cn(syncing && "animate-spin")} /> {syncing ? "Sincronizando…" : "Sincronizar FIAP School"}
            </Button>
            <Button size="lg" disabled={!children.length} onClick={openForm}>
              <Plus /> Adicionar
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <ChildFilter value={childFilter} onChange={setChildFilter} kids={children} />
        <label className="ml-auto flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={showTasks} onChange={(e) => setShowTasks(e.target.checked)} />
          Mostrar tarefas de casa ({HOMEWORK_DAYS} dias)
        </label>
      </div>

      {error && <p role="alert" className="mb-3 rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold">{error}</p>}
      {loading && <p className="text-muted-foreground" aria-busy="true">Carregando…</p>}

      {focus === null && (
        <div role="status" className="mb-3 flex items-start gap-3 rounded-xl border-2 border-ink bg-pool-soft p-3">
          <CalendarX2 aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p className="flex-1">
            <strong>Esse compromisso não está mais na agenda.</strong> Ele pode ter sido cancelado ou apagado. Veja o que vem por aí.
          </p>
          <Button variant="ghost" size="icon" aria-label="Fechar recado" onClick={() => router.replace(AGENDA_PATH)}>
            <X />
          </Button>
        </div>
      )}

      {!loading && !error && days.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title={!children.length ? "A agenda começa com uma criança" : filteredChild ? `Agenda livre para ${filteredChild.name}` : "Agenda livre por enquanto"}
        >
          <p>
            {children.length
              ? `Nenhum compromisso da escola até ${shortDay(until)}. Quando surgir uma prova, entrega ou evento, ele aparece aqui.`
              : "Cadastre quem vai usar o app para acompanhar provas, entregas e eventos."}
          </p>
          {children.length ? (
            <Button variant="outline" className="mt-4" onClick={openForm}>
              <Plus /> Adicionar compromisso
            </Button>
          ) : (
            <Button variant="outline" className="mt-4" nativeButton={false} render={<Link href="/parents/family" />}>
              Ir para Família
            </Button>
          )}
        </EmptyState>
      )}

      <ol className="flex flex-col gap-3">
        {days.map((date) => {
          const dayEvents = visibleEvents.filter((e) => e.date === date).sort((a, b) => (a.time ?? "99").localeCompare(b.time ?? "99"));
          const dayTasks = visibleTasks.filter((t) => t.date === date).sort((a, b) => a.time.localeCompare(b.time));
          const isToday = date === todayIso();
          return (
            <li key={date}>
              <Card className={cn(isToday && "bg-highlight-soft")}>
                <CardContent className="grid gap-3 md:grid-cols-[180px_1fr]">
                  <div>
                    <p className="font-display text-lg font-extrabold capitalize">{formatDay(date)}</p>
                    <p className="eyebrow text-leaf">{whenLabel(date)}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    {dayEvents.map((e) => {
                      const child = children.find((c) => c.id === e.childId);
                      const kind = SCHOOL_KIND_LABEL[e.kind];
                      const planned = hasPlan(e);
                      const focused = e.id === focusId;
                      if (!child) return null;
                      return (
                        <div
                          key={e.id}
                          id={`event-${e.id}`}
                          tabIndex={focused ? -1 : undefined}
                          className={cn(
                            "flex flex-wrap items-center gap-3 rounded-xl border-2 border-ink bg-card p-3 outline-none",
                            focused && "shadow-[4px_4px_0_0_var(--ink-shadow)] ring-4 ring-ring/60",
                          )}
                        >
                          {focused && (
                            <p className="eyebrow flex w-full items-center gap-1.5">
                              <BellRing aria-hidden className="size-4" /> Do aviso que você abriu
                            </p>
                          )}
                          <IconTile name={kind.icon} tone={e.kind === "exam" ? "orange" : e.kind === "assignment" ? "blue" : "lilac"} size="sm" />
                          <div className="min-w-40 flex-1">
                            <p className="font-bold">{e.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {kind.label}{e.subject ? ` · ${e.subject}` : ""}{e.time ? ` · ${e.time}` : ""}
                            </p>
                          </div>
                          <ChildAvatar child={child} size="sm" />
                          <Badge variant={e.source === "fiap" ? "default" : "outline"}>{e.source === "fiap" ? "FIAP School" : "Manual"}</Badge>
                          {e.source === "manual" && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Editar ${e.title}`}
                                onClick={() => setForm({ id: e.id, childId: e.childId, kind: e.kind, title: e.title, subject: e.subject ?? "", date: e.date, time: e.time ?? "" })}
                              >
                                <Pencil />
                              </Button>
                              <Button variant="ghost" size="icon" aria-label={`Excluir ${e.title}`} onClick={() => setRemoving({ id: e.id, title: e.title, planned })}>
                                <Trash2 />
                              </Button>
                            </>
                          )}
                          {e.kind === "exam" && date > todayIso() && (
                            <Button
                              size="sm"
                              variant={planned ? "ghost" : "outline"}
                              disabled={planned}
                              onClick={async () => {
                                if (await createStudyPlan(e)) toast.success(`Plano de estudo criado para ${child.name}: 20 min por dia até a véspera da prova`);
                              }}
                            >
                              <Sparkles /> {planned ? "Plano criado" : "Criar plano de estudo"}
                            </Button>
                          )}
                        </div>
                      );
                    })}
                    {dayTasks.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Tarefas de casa">
                        {dayTasks.map((t) => {
                          const child = children.find((c) => c.id === t.childId);
                          if (!child) return null;
                          return (
                            <li key={t.id} className={cn("flex items-center gap-1.5 rounded-full border-2 border-ink/25 bg-card py-0.5 pr-1 pl-2.5 text-sm", t.done && "bg-leaf-soft")}>
                              <AppIcon name={t.icon} className="size-4" /> {t.time} {t.title}
                              <span className="sr-only">· {child.name}</span><ChildAvatar child={child} size="sm" className="size-6 [&_svg]:size-3" />
                              {t.done && <Check aria-label="feita" className="size-4 text-leaf" strokeWidth={3} />}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>

      {!loading && children.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <p className="text-sm text-muted-foreground">Mostrando até <span className="font-mono">{shortDay(until)}</span></p>
          {canExtend && (
            <Button variant="outline" disabled={extending} onClick={() => setWindows((w) => w + 1)}>
              <ChevronDown /> {extending ? "Carregando…" : "Ver mais adiante"}
            </Button>
          )}
        </div>
      )}

      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Editar compromisso" : "Adicionar à agenda escolar"}</DialogTitle>
            <DialogDescription>{form?.id ? "Só compromissos adicionados por você podem ser editados." : "Para o que ainda não vem da FIAP School."}</DialogDescription>
          </DialogHeader>
          {form && (
            <div className="flex flex-col gap-4">
              <OptionCards
                label="Tipo"
                columns={3}
                value={form.kind}
                onChange={(v) => setForm({ ...form, kind: v as SchoolEventKind })}
                options={(Object.keys(SCHOOL_KIND_LABEL) as SchoolEventKind[]).map((k) => ({ value: k, label: SCHOOL_KIND_LABEL[k].label, icon: <AppIcon name={SCHOOL_KIND_LABEL[k].icon} /> }))}
              />
              {!form.id && (
              <OptionCards
                label="Filho"
                columns={3}
                value={form.childId}
                onChange={(v) => setForm({ ...form, childId: v as string })}
                options={children.map((c) => ({ value: c.id, label: c.name, icon: <AppIcon name={c.avatar} /> }))}
              />
              )}
              <div className="grid gap-1.5">
                <Label htmlFor="ev-titulo">Título</Label>
                <Input id="ev-titulo" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ex.: Prova de Inglês" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ev-materia">Matéria / detalhe</Label>
                <Input id="ev-materia" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="ev-data">Data</Label>
                  <Input id="ev-data" type="date" min={todayIso()} max={lastAgendaDay()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="ev-hora">Horário</Label>
                  <Input id="ev-hora" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button>
            <Button
              onClick={save}
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={removing !== null} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir da agenda?</DialogTitle>
            <DialogDescription>
              &ldquo;{removing?.title}&rdquo; sai da agenda e os avisos dele também.{removing?.planned && " O plano de estudo termina junto."} Não dá para desfazer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!removing || !(await remove(removing.id))) return;
                if (removing.id === focusId) router.replace(AGENDA_PATH); // senão o aviso "não está mais na agenda" apareceria
                toast.success("Removido da agenda");
                setRemoving(null);
              }}
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
