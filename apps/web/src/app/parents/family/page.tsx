"use client";

import { useState } from "react";
import { Mail, Plus, Smartphone, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { CHILD_AVATARS, type IconName } from "@app/domain";
import { childColors } from "@app/tokens";
import { ChildAvatar, GuardianAvatar, PageHeader } from "@/components/app/bits";
import { AppIcon } from "@/components/app/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/lib/store";
import { relativeTime, useBalance } from "@/lib/selectors";
import { cn } from "@/lib/utils";


const COLORS = childColors;

function ChildRow({ childId, onPair }: { childId: string; onPair: () => void }) {
  const child = useApp((s) => s.children.find((c) => c.id === childId)!);
  const points = useBalance(childId);
  return (
    <li className="flex flex-wrap items-center gap-4 py-3">
      <ChildAvatar child={child} size="lg" />
      <div className="min-w-40 flex-1">
        <p className="text-lg font-bold">{child.name}</p>
        <p className="text-sm text-muted-foreground">
          {new Date().getFullYear() - child.birthYear} anos · {child.grade} · {points} pontos
        </p>
        {child.pairedDevice && (
          <p className="mt-1 flex items-center gap-1 text-sm">
            <Smartphone className="size-4" aria-hidden /> Pareado: {child.pairedDevice}
          </p>
        )}
      </div>
      <Button variant="outline" onClick={onPair}>
        <Smartphone /> Parear aparelho
      </Button>
    </li>
  );
}

export default function FamilyPage() {
  const children = useApp((s) => s.children);
  const guardians = useApp((s) => s.guardians);
  const audit = useApp((s) => s.audit);
  const addChild = useApp((s) => s.addChild);
  const invite = useApp((s) => s.inviteGuardian);
  const pair = useApp((s) => s.pairDevice);

  const [childForm, setChildForm] = useState<null | { name: string; age: number; grade: string; avatar: IconName; color: string }>(null);
  const [inviteForm, setInviteForm] = useState<null | { name: string; email: string }>(null);
  const [pairing, setPairing] = useState<null | { name: string; code: string }>(null);

  return (
    <>
      <PageHeader title="Família" description="Filhos, responsáveis e o histórico de quem fez o quê." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-lg font-extrabold">Filhos</CardTitle>
              <CardDescription>Cada um com rotina, pontos e preferências próprias.</CardDescription>
            </div>
            <Button onClick={() => setChildForm({ name: "", age: 8, grade: "", avatar: "Panda", color: COLORS[3] })}>
              <Plus /> Adicionar
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {children.map((c) => (
                <ChildRow key={c.id} childId={c.id} onPair={() => setPairing({ name: c.name, code: pair(c.id) })} />
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-lg font-extrabold">Responsáveis</CardTitle>
              <CardDescription>Todos com as mesmas permissões. Cada aprovação fica registrada com o nome de quem aprovou.</CardDescription>
            </div>
            <Button onClick={() => setInviteForm({ name: "", email: "" })}>
              <UserPlus /> Convidar
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {guardians.map((g) => (
                <li key={g.id} className="flex items-center gap-3 py-3">
                  <GuardianAvatar guardian={g} />
                  <div className="flex-1">
                    <p className="font-bold">{g.name}</p>
                    <p className="text-sm text-muted-foreground">{g.email}</p>
                  </div>
                  <Badge variant={g.status === "active" ? "secondary" : "outline"}>{g.status === "active" ? "Ativo" : "Convite pendente"}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-extrabold">Histórico da família</CardTitle>
            <CardDescription>Quem aprovou, criou ou mudou o quê — para todos ficarem na mesma página.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-3 border-l-2 border-ink pl-4">
              {audit.slice(0, 15).map((a) => {
                const g = guardians.find((x) => x.id === a.guardianId);
                return (
                  <li key={a.id} className="relative">
                    <span aria-hidden className="absolute top-1.5 -left-[24px] size-3.5 rounded-full border-2 border-ink bg-highlight" />
                    <p>
                      <strong>{g?.name}</strong> · {a.action}
                    </p>
                    <p className="text-sm text-muted-foreground">{relativeTime(a.at)}</p>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>

      <Dialog open={childForm !== null} onOpenChange={(o) => !o && setChildForm(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cadastrar filho</DialogTitle>
            <DialogDescription>A criança não precisa de e-mail: ela entra pelo perfil ou por um aparelho pareado.</DialogDescription>
          </DialogHeader>
          {childForm && (
            <div className="flex flex-col gap-4">
              <div role="radiogroup" aria-label="Avatar" className="flex flex-wrap gap-1.5">
                {CHILD_AVATARS.map((a) => (
                  <button key={a} type="button" role="radio" aria-checked={childForm.avatar === a} aria-label={a}
                    onClick={() => setChildForm({ ...childForm, avatar: a })}
                    className={cn("flex size-12 items-center justify-center rounded-full border-2 [&_svg]:size-6", childForm.avatar === a ? "border-ink bg-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent hover:bg-muted")}>
                    <AppIcon name={a} />
                  </button>
                ))}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="c-nome">Nome</Label>
                <Input id="c-nome" value={childForm.name} onChange={(e) => setChildForm({ ...childForm, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="c-idade">Idade</Label>
                  <Input id="c-idade" type="number" min={6} max={18} value={childForm.age} onChange={(e) => setChildForm({ ...childForm, age: Number(e.target.value) })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="c-serie">Série</Label>
                  <Input id="c-serie" value={childForm.grade} placeholder="Ex.: 3º ano" onChange={(e) => setChildForm({ ...childForm, grade: e.target.value })} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setChildForm(null)}>Cancelar</Button>
            <Button
              onClick={() => {
                if (!childForm?.name.trim()) return toast.error("Informe o nome");
                addChild({ name: childForm.name, birthYear: new Date().getFullYear() - childForm.age, grade: childForm.grade || "—", avatar: childForm.avatar, color: childForm.color });
                toast.success(`${childForm.name} entrou para a família!`);
                setChildForm(null);
              }}
            >
              Cadastrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={inviteForm !== null} onOpenChange={(o) => !o && setInviteForm(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Convidar responsável</DialogTitle>
            <DialogDescription>A pessoa recebe um e-mail e passa a ver e aprovar tudo, com as mesmas permissões.</DialogDescription>
          </DialogHeader>
          {inviteForm && (
            <div className="flex flex-col gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="i-nome">Nome</Label>
                <Input id="i-nome" value={inviteForm.name} onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="i-email">E-mail</Label>
                <Input id="i-email" type="email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteForm(null)}>Cancelar</Button>
            <Button
              onClick={() => {
                if (!inviteForm?.name.trim() || !inviteForm.email.includes("@")) return toast.error("Preencha nome e e-mail válidos");
                invite(inviteForm.name, inviteForm.email);
                toast.success("Convite enviado");
                setInviteForm(null);
              }}
            >
              <Mail /> Enviar convite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={pairing !== null} onOpenChange={(o) => !o && setPairing(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Parear o aparelho de {pairing?.name}</DialogTitle>
            <DialogDescription>No celular ou tablet da criança, abra o app e digite este código. Ele vale por 10 minutos.</DialogDescription>
          </DialogHeader>
          <p className="rounded-2xl bg-muted py-6 text-center font-mono text-4xl font-extrabold tracking-[0.3em]" aria-label={`Código ${pairing?.code.split("").join(" ")}`}>
            {pairing?.code}
          </p>
          <DialogFooter>
            <Button onClick={() => setPairing(null)}>Pronto</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
