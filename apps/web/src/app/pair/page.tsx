"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { DEFAULT_PREFERENCES } from "@app/domain";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApplyPreferences } from "@/lib/a11y";
import { apiEnabled, claimPairing, sessionRole } from "@/lib/api/client";

/** Aparelho da criança (ADR-0005): digita o código que o responsável gerou e entra sem senha. */
export default function PairPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [disconnected] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("disconnected"));
  useApplyPreferences(DEFAULT_PREFERENCES);

  // Já pareado volta para o dia da criança; na demo não há aparelho para parear.
  const redirect = !apiEnabled ? "/profiles" : sessionRole() === "child" ? "/child" : null;
  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);
  if (redirect && !sending) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await claimPairing({ code, deviceName: deviceName.trim() || undefined });
    } catch (cause) {
      setError((cause as Error).message);
      setSending(false);
      return;
    }
    queryClient.clear();
    router.replace("/child");
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Logo compact className="mb-2" />
          <CardTitle className="text-3xl font-extrabold">Digite o <span className="mark">código</span></CardTitle>
          <CardDescription className="text-base">Peça para o seu responsável abrir Família e tocar em Parear aparelho.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-5" onSubmit={submit}>
            {disconnected && !error && (
              <p role="status" className="rounded-xl border-2 border-ink bg-pool-soft p-3 font-semibold text-ink">
                Este aparelho foi desconectado. Com um código novo, você entra de novo.
              </p>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="par-codigo">Código de 6 números</Label>
              <Input
                id="par-codigo"
                className="h-16 text-center font-mono text-3xl font-extrabold tracking-[0.3em] md:text-3xl"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                title="6 números"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="par-nome">Nome do aparelho (opcional)</Label>
              <Input id="par-nome" className="h-12" placeholder="Ex.: Tablet da sala" maxLength={60} value={deviceName} onChange={(e) => setDeviceName(e.target.value)} />
            </div>
            {error && <p role="alert" className="rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold text-ink">{error}</p>}
            <Button type="submit" size="xl" disabled={sending || code.length < 6}>{sending ? "Entrando…" : "Entrar"}</Button>
            <p className="text-center text-sm text-muted-foreground">
              É o aparelho da família toda?{" "}
              <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                Entrar como responsável
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
