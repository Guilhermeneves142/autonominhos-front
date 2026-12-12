"use client";

import { useState } from "react";
import { CalendarClock, CircleCheck, Lightbulb, Star } from "lucide-react";
import { toast } from "sonner";
import { IDEA_ICON_CHOICES, type Experience, type IconName } from "@app/domain";
import { AppIcon, IconTile } from "@/components/app/icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { playCue, usePreferences } from "@/lib/a11y";
import { useBalance } from "@/lib/selectors";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";


export default function ShopPage() {
  const childId = useApp((s) => s.activeChildId)!;
  const experiences = useApp((s) => s.experiences);
  const redemptions = useApp((s) => s.redemptions);
  const redeem = useApp((s) => s.redeem);
  const suggest = useApp((s) => s.suggestExperience);
  const prefs = usePreferences(childId);
  const points = useBalance(childId);
  const [confirm, setConfirm] = useState<Experience | null>(null);
  const [idea, setIdea] = useState<null | { title: string; icon: IconName }>(null);

  const mine = redemptions.filter((r) => r.childId === childId);
  const active = experiences.filter((e) => e.status === "active").sort((a, b) => a.cost - b.cost);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Loja de <span className="mark">experiências</span></h1>
          <p className="text-lg text-muted-foreground">Troque seus pontos por momentos em família.</p>
        </div>
        <p className="inline-flex items-center gap-2 rounded-2xl border-2 border-ink bg-highlight px-5 py-3 font-mono text-2xl font-bold text-on-highlight shadow-[3px_3px_0_0_var(--ink-shadow)]" aria-live="polite"><Star aria-hidden className="size-6 fill-current" /> {points}</p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {active.map((e) => {
          const can = points >= e.cost;
          const pct = Math.min(1, points / e.cost);
          return (
            <li key={e.id} className={cn("flex flex-col gap-3 rounded-3xl border-2 border-ink bg-card p-4", can && "shadow-[5px_5px_0_0_var(--ink-shadow)]")}>
              <div className="flex items-center gap-3">
                <IconTile name={e.icon} size="lg" />
                <div className="flex-1">
                  <p className="font-display text-xl font-extrabold leading-tight">{e.title}</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-mono text-sm font-bold text-muted-foreground"><Star aria-hidden className="size-4 fill-current" /> {e.cost}</p>
                </div>
              </div>
              <div>
                <div className="h-4 overflow-hidden rounded-full border-2 border-ink bg-card" role="progressbar" aria-valuemin={0} aria-valuemax={e.cost} aria-valuenow={Math.min(points, e.cost)} aria-label={`Progresso para ${e.title}`}>
                  <div className={cn("h-full", can ? "bg-leaf" : "bg-highlight")} style={{ width: `${pct * 100}%` }} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{can ? "Você já pode trocar!" : `Faltam ${e.cost - points} pontos`}</p>
              </div>
              <Button size="lg" disabled={!can} onClick={() => setConfirm(e)}>
                {can ? "Quero essa!" : "Juntando pontos…"}
              </Button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => setIdea({ title: "", icon: "Pizza" })}
        className="flex min-h-20 items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-ink bg-highlight-soft p-4 font-display text-lg font-extrabold outline-none hover:bg-highlight focus-visible:ring-4 focus-visible:ring-ring/40"
      >
        <Lightbulb className="size-7" aria-hidden /> Tenho uma ideia de experiência
      </button>

      {mine.length > 0 && (
        <section aria-labelledby="minhas">
          <h2 id="minhas" className="mb-2 text-xl font-extrabold">Minhas trocas</h2>
          <ul className="flex flex-col gap-2">
            {mine.map((r) => {
              const exp = experiences.find((e) => e.id === r.experienceId);
              return (
                <li key={r.id} className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-card p-3">
                  {exp && <IconTile name={exp.icon} size="sm" />}
                  <span className="flex-1 font-bold">{exp?.title}</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold">{r.status === "pending" ? <><CalendarClock aria-hidden className="size-4" /> combinando o dia</> : <><CircleCheck aria-hidden className="size-4 text-leaf" /> aconteceu</>}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Dialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl">
              {confirm && <IconTile name={confirm.icon} />} {confirm?.title}
            </DialogTitle>
            <DialogDescription className="text-base">
              Vai usar {confirm?.cost} dos seus {points} pontos. Depois a família combina o dia com você.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="lg" onClick={() => setConfirm(null)}>Ainda não</Button>
            <Button
              size="lg"
              onClick={() => {
                if (confirm && redeem(confirm.id, childId)) {
                  playCue(prefs, "done");
                  toast.success(`Oba! "${confirm.title}" vai acontecer`);
                }
                setConfirm(null);
              }}
            >
              Trocar!
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={idea !== null} onOpenChange={(o) => !o && setIdea(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl">Sugerir uma experiência</DialogTitle>
            <DialogDescription className="text-base">Sua família decide quantos pontos ela vale.</DialogDescription>
          </DialogHeader>
          {idea && (
            <div className="flex flex-col gap-3">
              <div role="radiogroup" aria-label="Ícone" className="grid grid-cols-5 gap-2">
                {IDEA_ICON_CHOICES.map((i) => (
                  <button key={i} type="button" role="radio" aria-checked={idea.icon === i} aria-label={i} onClick={() => setIdea({ ...idea, icon: i })}
                    className={cn("flex size-12 items-center justify-center rounded-xl border-2 [&_svg]:size-6", idea.icon === i ? "border-ink bg-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent hover:bg-muted")}>
                    <AppIcon name={i} />
                  </button>
                ))}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="ideia" className="text-base">O que você quer fazer?</Label>
                <Input id="ideia" className="h-12 text-lg" value={idea.title} onChange={(e) => setIdea({ ...idea, title: e.target.value })} placeholder="Ex.: Pizza caseira" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                if (!idea?.title.trim()) return toast.error("Escreva sua ideia");
                suggest(childId, idea.title, idea.icon);
                toast.success("Ideia enviada para sua família!");
                setIdea(null);
              }}
            >
              Enviar ideia
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
