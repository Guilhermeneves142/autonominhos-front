"use client";

import Link from "next/link";
import { ArrowRight, CheckCheck, CircleCheck, ClipboardList, Gift, Hand, Hourglass, Mail, School, Star, type LucideIcon } from "lucide-react";
import type { AppNotification, NotificationKind } from "@app/domain";
import { PageHeader } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useNotifications } from "@/lib/data/notifications";
import { relativeTime } from "@/lib/selectors";
import { cn } from "@/lib/utils";

const KIND: Record<NotificationKind, { icon: LucideIcon; label: string; tone: string; href: string; action: string }> = {
  help: { icon: Hand, label: "Pedido de ajuda", tone: "bg-orange-soft", href: "/parents", action: "Ver pedido" },
  submitted: { icon: Hourglass, label: "Para confirmar", tone: "bg-highlight-soft", href: "/parents/approvals", action: "Abrir fila" },
  redemption: { icon: Gift, label: "Loja", tone: "bg-lilac-soft", href: "/parents/rewards", action: "Abrir loja" },
  school: { icon: School, label: "Escola", tone: "bg-pool-soft", href: "/parents/agenda", action: "Ver na agenda" },
  achievement: { icon: Star, label: "Conquista", tone: "bg-leaf-soft", href: "/parents", action: "Ver progresso" },
  summary: { icon: ClipboardList, label: "Resumo", tone: "bg-card", href: "/parents", action: "Ver painel" },
  invite: { icon: Mail, label: "Família", tone: "bg-card", href: "/parents/family", action: "Ver família" },
};

/** Aviso de escola abre a agenda no compromisso; os outros abrem a tela do assunto. */
const destination = (n: AppNotification) =>
  n.kind === "school" && n.refId ? `${KIND.school.href}?event=${encodeURIComponent(n.refId)}` : KIND[n.kind].href;

export default function NotificationsPage() {
  const { items, loading, error, markRead, loadMore, digest, settings, setSetting } = useNotifications();

  return (
    <>
      <PageHeader
        title="Notificações"
        description="Avisos curtos e um resumo por dia — em vez de dezenas de alertas soltos."
        actions={
          <Button variant="outline" onClick={() => markRead()}>
            <CheckCheck /> Marcar todas como lidas
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="flex flex-col gap-2" aria-live="polite">
          {error && <li role="alert" className="rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold">{error}</li>}
          {loading && <li className="text-muted-foreground" aria-busy="true">Carregando…</li>}
          {!loading && !error && !items.length && <li className="text-muted-foreground">Nenhum aviso por aqui.</li>}
          {items.map((n) => (
            <li key={n.id}>
              <Link
                href={destination(n)}
                onClick={() => markRead(n.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  n.read ? "border-ink/20 bg-card" : "border-ink bg-card shadow-[3px_3px_0_0_var(--ink-shadow)]",
                )}
              >
                {(() => { const K = KIND[n.kind]; return <span aria-hidden className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink", K.tone)}><K.icon className="size-5" /></span>; })()}
                <span className="flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-bold">{n.title}</span>
                    {!n.read && <span className="rounded-full border-2 border-ink bg-highlight px-2 font-mono text-[0.7rem] font-bold text-on-highlight">nova</span>}
                  </span>
                  <span className="block text-sm text-muted-foreground">{n.body}</span>
                  <span className="mt-1 flex items-center gap-1 text-sm font-bold">{KIND[n.kind].action} <ArrowRight aria-hidden className="size-4" /></span>
                </span>
                <span className="text-xs whitespace-nowrap text-muted-foreground">{relativeTime(n.at)}</span>
              </Link>
            </li>
          ))}
          {loadMore && (
            <li>
              <Button variant="outline" onClick={loadMore}>Ver avisos anteriores</Button>
            </li>
          )}
        </ul>

        <div className="flex flex-col gap-4">
          <Card className="bg-highlight text-on-highlight">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-extrabold"><ClipboardList aria-hidden className="size-5" /> Resumo do dia</CardTitle>
              <CardDescription className="eyebrow text-ink/80">Prévia do alerta enviado às 20h</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2 text-base [&_li]:flex [&_li]:items-center [&_li]:gap-2 [&_svg]:size-4.5 [&_svg]:shrink-0">
                <li><CircleCheck aria-hidden /> {digest.done} tarefas feitas hoje</li>
                <li><Hourglass aria-hidden /> {digest.pending} esperando sua confirmação</li>
                <li><School aria-hidden /> {digest.events} compromisso(s) da escola nos próximos 2 dias</li>
                {digest.help !== null && <li><Hand aria-hidden /> {digest.help} pedido(s) de ajuda em aberto</li>}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-extrabold">O que avisar</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              {(
                [
                  ["summary", "Resumo diário às 20h"],
                  ["help", "Pedidos de ajuda (na hora)"],
                  ["school", "Provas e entregas (2 dias antes)"],
                  ["submitted", "Cada tarefa enviada"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex min-h-11 items-center justify-between gap-3">
                  <span>{label}</span>
                  <Switch checked={settings[key]} onCheckedChange={(v) => setSetting(key, v)} />
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
