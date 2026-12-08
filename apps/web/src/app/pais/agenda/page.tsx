"use client";

import { useMemo, useState } from "react";
import { Check, Plus, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { SCHOOL_KIND_LABEL, addDays, isoDate, type SchoolEventKind } from "@app/domain";
import { ChildAvatar, ChildFilter, PageHeader } from "@/components/app/bits";
import { AppIcon, IconTile } from "@/components/app/icon";
import { OptionCards } from "@/components/app/option-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/lib/store";
import { formatDay, todayIso, whenLabel } from "@/lib/selectors";
import { cn } from "@/lib/utils";

export default function AgendaPage() {
  const events = useApp((s) => s.schoolEvents);
  const children = useApp((s) => s.children);
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  const sync = useApp((s) => s.syncFiapSchool);
  const addEvent = useApp((s) => s.addSchoolEvent);
  const studyPlan = useApp((s) => s.createStudyPlan);

  const [childFilter, setChildFilter] = useState("todos");
  const [showTasks, setShowTasks] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [form, setForm] = useState<null | { childId: string; kind: SchoolEventKind; title: string; subject: string; date: string; time: string }>(null);

  const days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 14 }, (_, i) => isoDate(addDays(today, i)));
  }, []);

  const matchChild = (id: string) => childFilter === "todos" || childFilter === id;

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
              onClick={() => {
                setSyncing(true);
                setTimeout(() => {
                  const n = sync();
                  setSyncing(false);
                  toast.success(n ? `${n} novo(s) compromisso(s) da FIAP School` : "Agenda já está em dia com a FIAP School");
                }, 900);
              }}
            >
              <RefreshCw className={cn(syncing && "animate-spin")} /> {syncing ? "Sincronizando…" : "Sincronizar FIAP School"}
            </Button>
            <Button size="lg" onClick={() => setForm({ childId: children[0].id, kind: "prova", title: "", subject: "", date: todayIso(), time: "08:00" })}>
              <Plus /> Adicionar
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <ChildFilter value={childFilter} onChange={setChildFilter} kids={children} />
        <label className="ml-auto flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={showTasks} onChange={(e) => setShowTasks(e.target.checked)} />
          Mostrar tarefas de casa
        </label>
      </div>

      <ol className="flex flex-col gap-3">
        {days.map((date) => {
          const dayEvents = events.filter((e) => e.date === date && matchChild(e.childId));
          const dayTasks = showTasks
            ? occurrences.filter((o) => o.date === date && matchChild(o.childId) && o.status !== "nao_realizada")
            : [];
          if (!dayEvents.length && !dayTasks.length) return null;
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
                      const child = children.find((c) => c.id === e.childId)!;
                      const kind = SCHOOL_KIND_LABEL[e.kind];
                      const hasPlan = templates.some((t) => t.title === `Estudar: ${e.title}` && !t.archived);
                      return (
                        <div key={e.id} className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-ink bg-card p-3">
                          <IconTile name={kind.icon} tone={e.kind === "prova" ? "orange" : e.kind === "entrega" ? "blue" : "lilac"} size="sm" />
                          <div className="min-w-40 flex-1">
                            <p className="font-bold">{e.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {kind.label}{e.subject ? ` · ${e.subject}` : ""}{e.time ? ` · ${e.time}` : ""}
                            </p>
                          </div>
                          <ChildAvatar child={child} size="sm" />
                          <Badge variant={e.source === "fiap" ? "default" : "outline"}>{e.source === "fiap" ? "FIAP School" : "Manual"}</Badge>
                          {e.kind === "prova" && date >= todayIso() && (
                            <Button
                              size="sm"
                              variant={hasPlan ? "ghost" : "outline"}
                              disabled={hasPlan}
                              onClick={() => {
                                studyPlan(e.id);
                                toast.success(`Plano de estudo criado para ${child.name}: 20 min por dia até a prova`);
                              }}
                            >
                              <Sparkles /> {hasPlan ? "Plano criado" : "Criar plano de estudo"}
                            </Button>
                          )}
                        </div>
                      );
                    })}
                    {dayTasks.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Tarefas de casa">
                        {dayTasks
                          .map((o) => ({ o, t: templates.find((t) => t.id === o.templateId)! }))
                          .filter(({ t }) => t && !t.archived)
                          .sort((a, b) => a.t.time.localeCompare(b.t.time))
                          .map(({ o, t }) => {
                            const child = children.find((c) => c.id === o.childId)!;
                            return (
                              <li key={o.id} className={cn("flex items-center gap-1.5 rounded-full border-2 border-ink/25 bg-card py-0.5 pr-1 pl-2.5 text-sm", o.status === "concluida" && "bg-leaf-soft")}>
                                <AppIcon name={t.icon} className="size-4" /> {t.time} {t.title}
                                <span className="sr-only">· {child.name}</span><ChildAvatar child={child} size="sm" className="size-6 [&_svg]:size-3" />
                                {o.status === "concluida" && <Check aria-label="feita" className="size-4 text-leaf" strokeWidth={3} />}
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

      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar à agenda escolar</DialogTitle>
            <DialogDescription>Para o que ainda não vem da FIAP School.</DialogDescription>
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
              <OptionCards
                label="Filho"
                columns={3}
                value={form.childId}
                onChange={(v) => setForm({ ...form, childId: v as string })}
                options={children.map((c) => ({ value: c.id, label: c.name, icon: <AppIcon name={c.avatar} /> }))}
              />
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
                  <Input id="ev-data" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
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
              onClick={() => {
                if (!form?.title.trim()) return toast.error("Dê um título");
                addEvent({ childId: form.childId, kind: form.kind, title: form.title, subject: form.subject, date: form.date, time: form.time, source: "manual" });
                toast.success("Adicionado à linha do tempo");
                setForm(null);
              }}
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
