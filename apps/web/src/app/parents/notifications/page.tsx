"use client";

import { useMemo, useState } from "react";
import { CheckCheck, CircleCheck, ClipboardList, Gift, Hand, Hourglass, Mail, School, Star, type LucideIcon } from "lucide-react";
import type { NotificationKind } from "@app/domain";
import { PageHeader } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useApp } from "@/lib/store";
import { daysUntil, relativeTime, todayIso, useApprovalQueue } from "@/lib/selectors";
import { cn } from "@/lib/utils";

const KIND: Record<NotificationKind, { icon: LucideIcon; label: string; tone: string }> = {
  help: { icon: Hand, label: "Pedido de ajuda", tone: "bg-orange-soft" },
  submitted: { icon: Hourglass, label: "Para confirmar", tone: "bg-highlight-soft" },
  redemption: { icon: Gift, label: "Loja", tone: "bg-lilac-soft" },
  school: { icon: School, label: "Escola", tone: "bg-pool-soft" },
  achievement: { icon: Star, label: "Conquista", tone: "bg-leaf-soft" },
  summary: { icon: ClipboardList, label: "Resumo", tone: "bg-card" },
  invite: { icon: Mail, label: "Família", tone: "bg-card" },
};

export default function NotificationsPage() {
  const notifications = useApp((s) => s.notifications);
  const markRead = useApp((s) => s.markRead);
  const occurrences = useApp((s) => s.occurrences);
  const events = useApp((s) => s.schoolEvents);
  const helpRequests = useApp((s) => s.helpRequests);
  const queue = useApprovalQueue();
  const [settings, setSettings] = useState({ summary: true, help: true, school: true, submitted: false });

  const digest = useMemo(() => {
    const today = todayIso();
    return {
      done: occurrences.filter((o) => o.date === today && o.status === "completed").length,
      events: events.filter((e) => daysUntil(e.date) > 0 && daysUntil(e.date) <= 2).length,
      help: helpRequests.filter((h) => !h.acknowledgedBy).length,
    };
  }, [occurrences, events, helpRequests]);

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
          {notifications.map((n) => (
            <li key={n.id}>
              <button
                type="button"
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
                </span>
                <span className="text-xs whitespace-nowrap text-muted-foreground">{relativeTime(n.at)}</span>
              </button>
            </li>
          ))}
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
                <li><Hourglass aria-hidden /> {queue.length} esperando sua confirmação</li>
                <li><School aria-hidden /> {digest.events} compromisso(s) da escola nos próximos 2 dias</li>
                <li><Hand aria-hidden /> {digest.help} pedido(s) de ajuda em aberto</li>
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
                  <Switch checked={settings[key]} onCheckedChange={(v) => setSettings({ ...settings, [key]: v })} />
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
