"use client";

import { useState } from "react";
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
import { useApprovals } from "@/lib/data/approvals";
import { relativeTime } from "@/lib/selectors";

export default function ApprovalsPage() {
  const { queue, loading, error, busy, history, approve, sendBack } = useApprovals();
  const children = useApp((s) => s.children);

  const [picked, setSelected] = useState<string[]>([]);
  const [retryFor, setRetryFor] = useState<string | null>(null);
  const [note, setNote] = useState(RETRY_SUGGESTIONS[0]);

  const allIds = queue.map((q) => q.id);
  // Outro responsável pode ter respondido enquanto a tela estava aberta: só vale o que ainda está na fila.
  const selected = picked.filter((id) => allIds.includes(id));
  const allSelected = selected.length > 0 && selected.length === allIds.length;

  const doApprove = async (ids: string[]) => {
    if (!(await approve(ids))) return;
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
          {error && <p role="alert" className="mb-3 rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold text-ink">{error}</p>}
          {loading ? (
            <p className="text-muted-foreground" aria-busy="true">Carregando…</p>
          ) : queue.length === 0 ? (
            !error && <EmptyState icon={PartyPopper} title="Tudo confirmado!">Quando alguém enviar uma tarefa, ela aparece aqui.</EmptyState>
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
                <Button className="ml-auto" size="lg" disabled={busy || selected.length === 0} onClick={() => void doApprove(selected)}>
                  <CheckCheck /> Aprovar selecionadas
                </Button>
              </div>

              <ul className="flex flex-col gap-3">
                {queue.map((o) => {
                  const child = children.find((c) => c.id === o.childId);
                  if (!child) return null; // a família ainda está sendo recarregada
                  const isSel = selected.includes(o.id);
                  return (
                    <li key={o.id}>
                      <Card className={isSel ? "bg-highlight-soft" : undefined}>
                        <CardContent className="flex flex-wrap items-center gap-4">
                          <Checkbox
                            checked={isSel}
                            onCheckedChange={(c) => setSelected((s) => (c ? [...s, o.id] : s.filter((x) => x !== o.id)))}
                            aria-label={`Selecionar ${o.title} de ${child.name}`}
                            className="size-5"
                          />
                          <IconTile name={o.icon} size="lg" />
                          <div className="min-w-48 flex-1">
                            <p className="text-lg font-bold leading-tight">{o.title}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                              <ChildAvatar child={child} size="sm" /> {child.name} · enviada {relativeTime(o.submittedAt)}
                              <Badge variant="outline">{CONFIRMATION_LABEL[o.confirmationLevel].label}</Badge>
                              <Badge variant="secondary">+{o.points} pts</Badge>
                            </p>
                            {o.stepsTotal > 0 && (
                              <p className="mt-1 flex items-center gap-1 text-sm"><Check aria-hidden className="size-4 text-leaf" strokeWidth={3} /> {o.stepsDone} de {o.stepsTotal} etapas marcadas</p>
                            )}
                          </div>
                          {o.hasPhoto && (
                            <div
                              className="flex h-20 w-28 flex-col items-center justify-center rounded-xl hatch border-2 border-dashed border-ink/40 text-xs font-semibold text-muted-foreground"
                              role="img"
                              aria-label={`Foto enviada por ${child.name}`}
                            >
                              <Camera className="size-6" aria-hidden /> foto
                            </div>
                          )}
                          <div className="flex gap-2">
                            <Button variant="outline" size="lg" disabled={busy} onClick={() => { setRetryFor(o.id); setNote(RETRY_SUGGESTIONS[0]); }}>
                              <RotateCcw /> Tentar de novo
                            </Button>
                            <Button size="lg" disabled={busy} onClick={() => void doApprove([o.id])}>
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
              {history.error && <p role="alert" className="font-semibold">{history.error}</p>}
              {history.loading && <p className="text-muted-foreground" aria-busy="true">Carregando…</p>}
              {!history.loading && !history.error && history.items.length === 0 && (
                <p className="text-muted-foreground">Ainda não há decisões por aqui.</p>
              )}
              <ul className="divide-y">
                {history.items.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-center gap-3 py-3">
                    <GuardianAvatar guardian={{ name: h.guardianName, avatar: "" }} className="size-8 text-sm" />
                    <p className="flex-1">
                      <strong>{h.guardianName}</strong> {h.decision === "approved" ? "aprovou" : "pediu para tentar de novo"}{" "}
                      <strong>{h.taskTitle}</strong> de {h.childName}
                      {h.note && <span className="block text-sm text-muted-foreground">“{h.note}”</span>}
                    </p>
                    <span className="text-sm text-muted-foreground">{relativeTime(h.at)}</span>
                  </li>
                ))}
              </ul>
              {history.loadMore && <Button variant="outline" className="mt-3" onClick={history.loadMore}>Ver decisões anteriores</Button>}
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
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label="Recado para a criança" rows={3} maxLength={300} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRetryFor(null)}>Cancelar</Button>
            <Button
              disabled={busy || !note.trim()}
              onClick={async () => {
                if (!retryFor || !(await sendBack(retryFor, note.trim()))) return;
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
