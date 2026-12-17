"use client";

import { AgentKeyCard } from "@/components/app/agent-key-card";
import { PageHeader } from "@/components/app/bits";
import { apiEnabled } from "@/lib/api/client";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Configurações" description="Ajustes da família que não dependem de cada pessoa." />
      <section aria-labelledby="ai-heading" className="flex max-w-2xl flex-col gap-3">
        <h2 id="ai-heading" className="font-display text-xl font-extrabold">
          Inteligência artificial
        </h2>
        <p className="text-muted-foreground">
          O agente do Autonominhos usa o Claude Sonnet, da Anthropic. A chave é da família: fica guardada cifrada no banco e serve para todos os responsáveis.
        </p>
        {apiEnabled ? (
          <AgentKeyCard />
        ) : (
          <p role="note" className="rounded-xl border-2 border-ink bg-orange-soft p-3 font-bold">
            Disponível quando a Web está ligada à API (defina NEXT_PUBLIC_API_URL).
          </p>
        )}
      </section>
    </>
  );
}
