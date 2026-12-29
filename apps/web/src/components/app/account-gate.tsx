"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiEnabled, sessionRole } from "@/lib/api/client";
import { useAccount } from "@/lib/data/account";

/**
 * Só mostra a tela depois de saber de quem é a sessão e de carregar a conta.
 * No modo demo (sem API) deixa passar direto.
 */
export function AccountGate({ area, children }: { area: "guardian" | "profiles" | "child"; children: React.ReactNode }) {
  const router = useRouter();
  const role = sessionRole();
  const account = useAccount();

  // O aparelho pareado só abre a área da criança; sem sessão, cada área tem a sua entrada.
  const redirect = !apiEnabled
    ? null
    : role === "child"
      ? area === "child" ? null : "/child"
      : role === null
        ? area === "guardian" ? "/login" : "/pair"
        : null;
  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (redirect) return null;
  if (!apiEnabled || account.data) return children;
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      {account.error ? (
        <>
          <p role="alert" className="max-w-md text-lg font-semibold">{account.error.message}</p>
          <Button size="lg" disabled={account.isFetching} onClick={() => void account.refetch()}>
            <RefreshCw /> Tentar de novo
          </Button>
        </>
      ) : (
        <p className="text-muted-foreground" aria-busy="true">Carregando…</p>
      )}
    </main>
  );
}
