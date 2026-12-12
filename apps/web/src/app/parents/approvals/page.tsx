"use client";

import { useMemo, useState } from "react";
import { Camera, Check, CheckCheck, PartyPopper, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { CONFIRMATION_LABEL, RETRY_SUGGESTIONS } from "@app/domain";
import { ChildAvatar, EmptyState, GuardianAvatar, PageHeader } from "@/components/app/bits";
import { IconTile } from "@/components/app/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/store";
import { relativeTime, useApprovalQueue } from "@/lib/selectors";

export default function ApprovalsPage() {
  const queue = useApprovalQueue();
  const children = useApp((s) => s.children);
  const guardians = useApp((s) => s.guardians);
  const approvals = useApp((s) => s.approvals);
  const occurrences = useApp((s) => s.occurrences);
  const templates = useApp((s) => s.templates);
  const approve = useApp((s) => s.approve);
  const sendBack = useApp((s) => s.sendBack);

  const [selected, setSelected] = useState<string[]>([]);
  const [retryFor, setRetryFor] = useState<string | null>(null);
  const [note, setNote] = useState(RETRY_SUGGESTIONS[0]);

  const allIds = queue.map((q) => q.occurrence.id);
  const allSelected = selected.length > 0 && selected.length === allIds.length;

  const history = useMemo(
    () =>
      [...approvals]
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 30)
        .map((a) => {
          const o = occurrences.find((x) => x.id === a.occurrenceId);
          return {
            a,
            child: children.find((c) => c.id === o?.childId),
            template: templates.find((t) => t.id === o?.templateId),
            guardian: guardians.find((g) => g.id === a.guardianId),
          };
        }),
    [approvals, occurrences, children, templates, guardians],
  );

  const doApprove = (ids: string[]) => {
    approve(ids);
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    toast.success(ids.length > 1 ? `${ids.length} tarefas aprovadas. Pontos creditados!` : "Tarefa aprovada. Pontos creditados!");
  };

  return (
    <>
      <PageHeader
        title="Fila de confirmação"
        description="Tarefas que seus filhos enviaram. Aprove com 1 toque ou selecione várias e aprove em lote. Devolver nunca tira pontos."
      />

      <Tabs defaultValue="fila">
        <TabsList className="mb-4 h-11">
          <TabsTrigger value="fila" className="px-4">Aguardando ({queue.length})</TabsTrigger>
          <TabsTrigger value="historico" className="px-4">Histórico de quem aprovou</TabsTrigger>
        </TabsList>

        <TabsContent value="fila">
          {queue.length === 0 ? (
            <EmptyState icon={PartyPopper} title="Tudo confirmado!">Quando alguém enviar uma tarefa, ela aparece aqui.</EmptyState>
          ) : (
            <>
              <div className="sticky top-14 z-20 mb-3 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-3 lg:top-2">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 px-2 font-semibold">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={selected.length > 0 && !allSelected}
                    onCheckedChange={(c) => setSelected(c ? allIds : [])}
                    className="size-5"
                  />
                  Selecionar todas
                </label>
                <span className="text-sm text-muted-foreground" aria-live="polite">
                  {selected.length} selecionada(s)
                </span>
                <Button className="ml-auto" size="lg" disabled={selected.length === 0} onClick={() => doApprove(selected)}>
                  <CheckCheck /> Aprovar selecionadas
                </Button>
              </div>

              <ul className="flex flex-col gap-3">
                {queue.map(({ occurrence: o, template: t }) => {
                  const child = children.find((c) => c.id === o.childId)!;
                  const isSel = selected.includes(o.id);
                  return (
                    <li key={o.id}>
                      <Card className={isSel ? "bg-highlight-soft" : undefined}>
                        <CardContent className="flex flex-wrap items-center gap-4">
                          <Checkbox
                            checked={isSel}
                            onCheckedChange={(c) => setSelected((s) => (c ? [...s, o.id] : s.filter((x) => x !== o.id)))}
                            aria-label={`Selecionar ${t.title} de ${child.name}`}
                            className="size-5"
                          />
                          <IconTile name={t.icon} size="lg" />
                          <div className="min-w-48 flex-1">
                            <p className="text-lg font-bold leading-tight">{t.title}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                              <ChildAvatar child={child} size="sm" /> {child.name} · enviada {relativeTime(o.submittedAt ?? o.date)}
                              <Badge variant="outline">{CONFIRMATION_LABEL[t.confirmationLevel].label}</Badge>
                              <Badge variant="secondary">+{t.points} pts</Badge>
                            </p>
                            {t.steps.length > 0 && (
                              <p className="mt-1 flex items-center gap-1 text-sm"><Check aria-hidden className="size-4 text-leaf" strokeWidth={3} /> {o.completedSteps.length} de {t.steps.length} etapas marcadas</p>
                            )}
                          </div>
                          {o.evidence && (
                            <div
                              className="flex h-20 w-28 flex-col items-center justify-center rounded-xl hatch border-2 border-dashed border-ink/40 text-xs font-semibold text-muted-foreground"
                              role="img"
                              aria-label={`Foto enviada por ${child.name}`}
                            >
                              <Camera className="size-6" aria-hidden /> foto
                            </div>
                          )}
                          <div className="flex gap-2">
                            <Button variant="outline" size="lg" onClick={() => { setRetryFor(o.id); setNote(RETRY_SUGGESTIONS[0]); }}>
                              <RotateCcw /> Tentar de novo
                            </Button>
                            <Button size="lg" onClick={() => doApprove([o.id])}>
                              <Check /> Aprovar
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </TabsContent>

        <TabsContent value="historico">
          <Card>
            <CardContent>
              <ul className="divide-y">
                {history.map(({ a, child, template, guardian }) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                    {guardian && <GuardianAvatar guardian={guardian} className="size-8 text-sm" />}
                    <p className="flex-1">
                      <strong>{guardian?.name}</strong> {a.decision === "approved" ? "aprovou" : "pediu para tentar de novo"}{" "}
                      <strong>{template?.title}</strong> de {child?.name}
                      {a.note && <span className="block text-sm text-muted-foreground">“{a.note}”</span>}
                    </p>
                    <span className="text-sm text-muted-foreground">{relativeTime(a.at)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={retryFor !== null} onOpenChange={(o) => !o && setRetryFor(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pedir para tentar de novo</DialogTitle>
            <DialogDescription>Sem punição: a tarefa volta para a criança com o seu recado, e os pontos continuam disponíveis.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            {RETRY_SUGGESTIONS.map((s) => (
              <Button key={s} variant={note === s ? "secondary" : "outline"} size="sm" onClick={() => setNote(s)}>
                {s}
              </Button>
            ))}
          </div>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label="Recado para a criança" rows={3} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRetryFor(null)}>Cancelar</Button>
            <Button
              onClick={() => {
                if (retryFor) sendBack(retryFor, note);
                setRetryFor(null);
                toast("Recado enviado. A tarefa voltou para a criança.");
              }}
            >
              Enviar recado
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
