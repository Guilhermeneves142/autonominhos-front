"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Pencil, Plus, Smartphone, Trash2, Unplug, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import type { Child, IconName } from "@app/domain";
import { childColors } from "@app/tokens";
import { AvatarPicker } from "@/components/app/avatar-picker";
import { ChildAvatar, GuardianAvatar, PageHeader } from "@/components/app/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiEnabled } from "@/lib/api/client";
import { useFamily, type Device, type FamilyData, type PairingCode } from "@/lib/data/family";
import { usePoints } from "@/lib/data/rewards";
import { relativeTime } from "@/lib/selectors";

type ChildForm = { id?: string; name: string; age: number; grade: string; avatar: IconName; color: string };
type Confirmation = { title: string; description: string; action: string; run: () => Promise<boolean> };

const thisYear = () => new Date().getFullYear();

function ChildRow({ child, devices, onEdit, onPair, onUnpair }: { child: Child; devices: Device[]; onEdit: () => void; onPair: () => void; onUnpair: (d: Device) => void }) {
  const points = usePoints(child.id);
  return (
    <li className="flex flex-wrap items-center gap-4 py-3">
      <ChildAvatar child={child} size="lg" />
      <div className="min-w-40 flex-1">
        <p className="text-lg font-bold">{child.name}</p>
        <p className="text-sm text-muted-foreground">
          {thisYear() - child.birthYear} anos · {child.grade} · {points ?? "…"} pontos
        </p>
        {devices.length > 0 && (
          <ul aria-label={`Aparelhos de ${child.name}`}>
            {devices.map((d) => (
              <li key={d.id} className="mt-1 flex items-center gap-1 text-sm">
                <Smartphone className="size-4 shrink-0" aria-hidden /> {d.name}
                <Button variant="ghost" size="icon-sm" aria-label={`Desconectar ${d.name}`} onClick={() => onUnpair(d)}>
                  <Unplug />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onPair}>
          <Smartphone /> Parear aparelho
        </Button>
        <Button variant="outline" size="icon" aria-label={`Editar ${child.name}`} onClick={onEdit}>
          <Pencil />
        </Button>
      </div>
    </li>
  );
}

function ChildDialog({ form, setForm, family, onRemove }: { form: ChildForm | null; setForm: (f: ChildForm | null) => void; family: FamilyData; onRemove: (f: ChildForm) => void }) {
  const [saving, setSaving] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    const ok = await family.saveChild(
      { name: form.name.trim(), birthYear: thisYear() - form.age, grade: form.grade.trim() || "—", avatar: form.avatar, color: form.color },
      form.id,
    );
    setSaving(false);
    if (!ok) return;
    toast.success(form.id ? "Dados atualizados" : `${form.name.trim()} entrou para a família!`);
    setForm(null);
  };

  return (
    <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{form?.id ? "Editar filho" : "Cadastrar filho"}</DialogTitle>
          <DialogDescription>A criança não precisa de e-mail: ela entra pelo perfil ou por um aparelho pareado.</DialogDescription>
        </DialogHeader>
        {form && (
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <AvatarPicker value={form.avatar} onChange={(avatar) => setForm({ ...form, avatar })} />
            <div className="grid gap-1.5">
              <Label htmlFor="c-nome">Nome</Label>
              <Input id="c-nome" maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="c-idade">Idade</Label>
                <Input id="c-idade" type="number" min={4} max={18} value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="c-serie">Série</Label>
                <Input id="c-serie" maxLength={40} value={form.grade} placeholder="Ex.: 3º ano" onChange={(e) => setForm({ ...form, grade: e.target.value })} />
              </div>
            </div>
            {form.id && (
              <Button type="button" variant="ghost" className="self-start" onClick={() => onRemove(form)}>
                <Trash2 /> Remover da família
              </Button>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setForm(null)}>Cancelar</Button>
              <Button type="submit" disabled={saving}>{saving ? "Salvando…" : form.id ? "Salvar" : "Cadastrar"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function InviteDialog({ open, onClose, family }: { open: boolean; onClose: () => void; family: FamilyData }) {
  const [email, setEmail] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const close = () => {
    setEmail("");
    setLink(null);
    onClose();
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const created = await family.invite(email.trim());
    setSaving(false);
    if (!created) return;
    if (created.link) return setLink(created.link);
    toast.success("Convite registrado");
    close();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link!);
      toast.success("Link copiado");
    } catch {
      toast.error("Não consegui copiar. Selecione o link e copie.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{link ? "Agora envie o link" : "Convidar responsável"}</DialogTitle>
          <DialogDescription>
            {link
              ? `Mande para ${email} por mensagem. Vale por 7 dias, para uma pessoa só, e não aparece de novo depois que você fechar.`
              : "A pessoa cria a própria senha e passa a ver e aprovar tudo, com as mesmas permissões."}
          </DialogDescription>
        </DialogHeader>
        {link ? (
          <>
            <Input readOnly aria-label="Link do convite" className="font-mono" value={link} onFocus={(e) => e.target.select()} />
            <DialogFooter>
              <Button variant="outline" onClick={close}>Pronto</Button>
              <Button onClick={() => void copy()}><Copy /> Copiar link</Button>
            </DialogFooter>
          </>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <div className="grid gap-1.5">
              <Label htmlFor="i-email">E-mail da pessoa</Label>
              <Input id="i-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={close}>Cancelar</Button>
              <Button type="submit" disabled={saving}><UserPlus /> {saving ? "Criando…" : "Criar convite"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Código com o tempo que falta. Monte com `key` no id: a contagem começa quando o código aparece. */
function CodeCountdown({ pairing, onRenew }: { pairing: PairingCode; onRenew: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.ceil((Date.parse(pairing.expiresAt) - now) / 1_000));

  if (left === 0) {
    return (
      <div className="flex flex-col gap-3 text-center">
        <p role="status" className="rounded-2xl bg-muted py-6 text-lg font-bold">Esse código venceu.</p>
        <Button variant="outline" onClick={onRenew}>Gerar outro</Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 text-center">
      <p className="rounded-2xl bg-muted py-6 font-mono text-4xl font-extrabold tracking-[0.3em]" aria-label={`Código ${pairing.code.split("").join(" ")}`}>
        {pairing.code}
      </p>
      <p className="font-mono text-sm text-muted-foreground">
        Vale por mais {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </p>
    </div>
  );
}

function PairingDialog({ pairing, childName, device, onRenew, onClose }: { pairing: PairingCode | null; childName: string; device: Device | undefined; onRenew: () => void; onClose: () => void }) {
  return (
    <Dialog open={pairing !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Parear o aparelho de {childName}</DialogTitle>
          <DialogDescription>
            {apiEnabled ? (
              <>No celular ou tablet da criança, abra <strong className="break-all text-foreground">{window.location.host}/pair</strong> e digite este código.</>
            ) : (
              "No celular ou tablet da criança, abra o app e digite este código."
            )}
          </DialogDescription>
        </DialogHeader>
        {device ? (
          <p role="status" className="flex items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-leaf-soft py-6 text-lg font-bold text-ink">
            <Check aria-hidden /> {device.name} pareado!
          </p>
        ) : (
          pairing && <CodeCountdown key={pairing.id} pairing={pairing} onRenew={onRenew} />
        )}
        <DialogFooter>
          <Button onClick={onClose}>Pronto</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function FamilyPage() {
  const family = useFamily();
  const { children, guardians, invites, devices, history, watchDevices } = family;
  const [childForm, setChildForm] = useState<ChildForm | null>(null);
  const [inviting, setInviting] = useState(false);
  const [pairing, setPairing] = useState<PairingCode | null>(null);
  const [confirming, setConfirming] = useState<Confirmation | null>(null);
  const [running, setRunning] = useState(false);

  const paired = devices.find((d) => d.id === pairing?.id);
  const waiting = pairing !== null && !paired;
  useEffect(() => watchDevices(waiting), [waiting, watchDevices]);

  const pair = async (childId: string) => setPairing(await family.startPairing(childId));
  const freeColor = childColors.find((color) => !children.some((c) => c.color === color)) ?? childColors[0];

  return (
    <>
      <PageHeader title="Família" description="Filhos, responsáveis e o histórico de quem fez o quê." />
      {family.error && <p role="alert" className="mb-4 rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold text-ink">{family.error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-lg font-extrabold">Filhos</CardTitle>
              <CardDescription>Cada um com rotina, pontos e preferências próprias.</CardDescription>
            </div>
            <Button onClick={() => setChildForm({ name: "", age: 8, grade: "", avatar: "Panda", color: freeColor })}>
              <Plus /> Adicionar
            </Button>
          </CardHeader>
          <CardContent>
            {children.length === 0 && <p className="text-muted-foreground">Nenhuma criança cadastrada ainda.</p>}
            <ul className="divide-y">
              {children.map((c) => (
                <ChildRow
                  key={c.id}
                  child={c}
                  devices={devices.filter((d) => d.childId === c.id)}
                  onEdit={() => setChildForm({ id: c.id, name: c.name, age: thisYear() - c.birthYear, grade: c.grade, avatar: c.avatar, color: c.color })}
                  onPair={() => void pair(c.id)}
                  onUnpair={(d) =>
                    setConfirming({
                      title: `Desconectar ${d.name}?`,
                      description: `${c.name} sai do app nesse aparelho na hora. Para voltar, é só gerar um código novo.`,
                      action: "Desconectar",
                      run: () => family.unpair(d),
                    })
                  }
                />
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
            <Button onClick={() => setInviting(true)}>
              <UserPlus /> Convidar
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {guardians.map((g) => (
                <li key={g.id} className="flex items-center gap-3 py-3">
                  <GuardianAvatar guardian={g} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{g.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{g.email}</p>
                  </div>
                  <Badge variant="secondary">Ativo</Badge>
                </li>
              ))}
              {invites.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3">
                  <GuardianAvatar guardian={{ name: i.email.toUpperCase(), avatar: "" }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{i.email}</p>
                    <Badge variant="outline">Convite pendente</Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Cancelar o convite de ${i.email}`}
                    onClick={() =>
                      setConfirming({
                        title: "Cancelar o convite?",
                        description: `O link enviado para ${i.email} para de funcionar. Você pode convidar de novo quando quiser.`,
                        action: "Cancelar convite",
                        run: () => family.cancelInvite(i.id),
                      })
                    }
                  >
                    <X />
                  </Button>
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
          <CardContent className="flex flex-col gap-4">
            {history.loading && <p className="text-muted-foreground" aria-busy="true">Carregando…</p>}
            {!history.loading && history.items.length === 0 && <p className="text-muted-foreground">Nada por aqui ainda.</p>}
            <ol className="flex flex-col gap-3 border-l-2 border-ink pl-4">
              {history.items.map((h) => (
                <li key={h.id} className="relative">
                  <span aria-hidden className="absolute top-1.5 -left-[24px] size-3.5 rounded-full border-2 border-ink bg-highlight" />
                  <p>
                    <strong>{h.who}</strong> · {h.summary}
                  </p>
                  <p className="text-sm text-muted-foreground">{relativeTime(h.at)}</p>
                </li>
              ))}
            </ol>
            {history.loadMore && <Button variant="outline" className="self-start" onClick={history.loadMore}>Ver mais antigos</Button>}
          </CardContent>
        </Card>
      </div>

      <ChildDialog
        form={childForm}
        setForm={setChildForm}
        family={family}
        onRemove={(f) => {
          setChildForm(null);
          setConfirming({
            title: `Remover ${children.find((c) => c.id === f.id)?.name ?? "a criança"}?`,
            description: "Tarefas, pontos, agenda e aparelhos dessa criança são apagados de vez. Não dá para desfazer.",
            action: "Remover",
            run: () => family.removeChild(f.id!),
          });
        }}
      />
      <InviteDialog open={inviting} onClose={() => setInviting(false)} family={family} />
      <PairingDialog
        pairing={pairing}
        childName={children.find((c) => c.id === pairing?.childId)?.name ?? ""}
        device={paired}
        onRenew={() => pairing && void pair(pairing.childId)}
        onClose={() => setPairing(null)}
      />

      <Dialog open={confirming !== null} onOpenChange={(o) => !o && setConfirming(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{confirming?.title}</DialogTitle>
            <DialogDescription>{confirming?.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(null)}>Voltar</Button>
            <Button
              variant="destructive"
              disabled={running}
              onClick={async () => {
                setRunning(true);
                const ok = await confirming!.run();
                setRunning(false);
                if (ok) setConfirming(null);
              }}
            >
              {confirming?.action}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
