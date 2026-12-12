"use client";

import { useMemo, useState } from "react";
import { Check, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Experience, IconName } from "@app/domain";
import { ChildAvatar, PageHeader } from "@/components/app/bits";
import { AppIcon, IconTile } from "@/components/app/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/store";
import { relativeTime } from "@/lib/selectors";
import { cn } from "@/lib/utils";

type Draft = Omit<Experience, "id" | "familyId"> & { id?: string };
const EXPERIENCE_ICONS: IconName[] = ["Clapperboard", "ChefHat", "Dices", "TreeDeciduous", "Moon", "Tent", "Bike", "Pizza", "Palette", "Waves", "Library", "Mic", "CakeSlice", "Gamepad2", "Music", "Rocket"];

export default function RewardsPage() {
  const experiences = useApp((s) => s.experiences);
  const redemptions = useApp((s) => s.redemptions);
  const children = useApp((s) => s.children);
  const upsert = useApp((s) => s.upsertExperience);
  const remove = useApp((s) => s.deleteExperience);
  const fulfill = useApp((s) => s.fulfillRedemption);
  const [draft, setDraft] = useState<Draft | null>(null);

  const activeList = experiences.filter((e) => e.status === "active");
  const suggestions = experiences.filter((e) => e.status === "suggested");
  const pending = useMemo(() => redemptions.filter((r) => r.status === "pending"), [redemptions]);

  return (
    <>
      <PageHeader
        title="Recompensas e experiências"
        description="Na loja só entram experiências em família — tempo junto, não objetos. Defina quanto cada uma custa em pontos."
        actions={
          <Button size="lg" onClick={() => setDraft({ title: "", icon: "Palette", cost: 100, description: "", status: "active" })}>
            <Plus /> Nova experiência
          </Button>
        }
      />

      {(pending.length > 0 || suggestions.length > 0) && (
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          {pending.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="font-extrabold">Trocas para combinar</CardTitle>
                <CardDescription>Seus filhos já trocaram os pontos. Falta marcar o dia!</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {pending.map((r) => {
                  const exp = experiences.find((e) => e.id === r.experienceId);
                  const child = children.find((c) => c.id === r.childId)!;
                  return (
                    <div key={r.id} className="flex items-center gap-3 rounded-xl border-2 border-ink/25 bg-card p-3">
                      <ChildAvatar child={child} size="sm" />
                      <p className="flex-1 text-sm">
                        <strong>{child.name}</strong> · {exp?.title} <span className="text-muted-foreground">· {relativeTime(r.at)}</span>
                      </p>
                      <Button size="sm" onClick={() => { fulfill(r.id); toast.success("Marcada como realizada"); }}>
                        <Check /> Realizada
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
          {suggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="font-extrabold">Sugestões das crianças</CardTitle>
                <CardDescription>Acordo feito junto: defina um valor e libere na loja.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {suggestions.map((e) => {
                  const child = children.find((c) => c.id === e.suggestedByChildId);
                  return (
                    <div key={e.id} className="flex items-center gap-3 rounded-xl border-2 border-ink bg-highlight-soft p-3 text-ink">
                      <IconTile name={e.icon} size="sm" />
                      <p className="flex-1 text-sm">
                        <strong>{e.title}</strong> · sugerido por {child?.name}
                      </p>
                      <Button size="sm" onClick={() => setDraft({ ...e, cost: e.cost || 150, status: "active" })}>
                        Definir valor
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {activeList.map((e) => (
          <li key={e.id}>
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-3">
                <div className="flex items-start gap-3">
                  <IconTile name={e.icon} size="lg" />
                  <div className="flex-1">
                    <p className="text-lg font-extrabold leading-tight">{e.title}</p>
                    {e.description && <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>}
                  </div>
                </div>
                <div className="mt-auto flex items-center gap-2">
                  <Badge className="h-8 px-3 text-sm"><Star aria-hidden className="fill-current" /> {e.cost}</Badge>
                  <span className="flex-1" />
                  <Button variant="ghost" size="icon" aria-label={`Editar ${e.title}`} onClick={() => setDraft({ ...e })}>
                    <Pencil />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Excluir ${e.title}`} onClick={() => { remove(e.id); toast(`"${e.title}" removida`); }}>
                    <Trash2 />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      <Dialog open={draft !== null} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Editar experiência" : "Nova experiência"}</DialogTitle>
            <DialogDescription>Ex.: escolher o filme, cozinhar juntos, um passeio.</DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="flex flex-col gap-4">
              <div role="radiogroup" aria-label="Ícone" className="grid grid-cols-8 gap-1.5">
                {EXPERIENCE_ICONS.map((i) => (
                  <button key={i} type="button" role="radio" aria-checked={draft.icon === i} aria-label={i} onClick={() => setDraft({ ...draft, icon: i })}
                    className={cn("flex size-10 items-center justify-center rounded-xl border-2 [&_svg]:size-5", draft.icon === i ? "border-ink bg-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent hover:bg-muted")}>
                    <AppIcon name={i} />
                  </button>
                ))}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="exp-titulo">Nome</Label>
                <Input id="exp-titulo" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="exp-desc">Descrição (opcional)</Label>
                <Textarea id="exp-desc" rows={2} value={draft.description ?? ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="exp-custo">Custo em pontos</Label>
                <Input id="exp-custo" type="number" min={10} step={10} value={draft.cost} onChange={(e) => setDraft({ ...draft, cost: Number(e.target.value) })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDraft(null)}>Cancelar</Button>
            <Button
              onClick={() => {
                if (!draft?.title.trim() || draft.cost <= 0) return toast.error("Preencha o nome e um custo maior que zero");
                upsert({ ...draft, status: "active" });
                toast.success("Experiência salva e disponível na loja");
                setDraft(null);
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
