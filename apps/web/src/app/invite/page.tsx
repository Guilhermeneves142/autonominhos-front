"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_PREFERENCES } from "@app/domain";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApplyPreferences } from "@/lib/a11y";
import { acceptInvite, apiEnabled, lookupInvite } from "@/lib/api/client";

const onHashChange = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

/** Aceitar o convite de outro responsável (P05). O token vem depois do "#", que não sai do navegador. */
export default function InvitePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useSyncExternalStore(onHashChange, () => window.location.hash.slice(1), () => "");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useApplyPreferences(DEFAULT_PREFERENCES);

  const invite = useQuery({ queryKey: ["invite", token], queryFn: () => lookupInvite(token), enabled: apiEnabled && token !== "", retry: false });
  const problem = !apiEnabled
    ? "Convites funcionam quando a Web está ligada à API."
    : !token
      ? "O link do convite está incompleto. Peça para quem convidou você copiar de novo."
      : invite.error?.message;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await acceptInvite({ token, displayName: name, password });
    } catch (cause) {
      setError((cause as Error).message);
      setSending(false);
      return;
    }
    queryClient.clear();
    router.replace("/parents");
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Logo compact className="mb-2" />
          <CardTitle className="text-3xl font-extrabold">
            Convite{invite.data && <>: <span className="mark">{invite.data.familyName}</span></>}
          </CardTitle>
          {invite.data && (
            <CardDescription>
              {invite.data.invitedByName ?? "Um responsável"} convidou você para acompanhar a rotina das crianças, com as mesmas permissões.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {problem ? (
            <div className="flex flex-col gap-4">
              <p role="alert" className="rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold text-ink">{problem}</p>
              <Button variant="outline" nativeButton={false} render={<Link href="/login" />}>Ir para o login</Button>
            </div>
          ) : !invite.data ? (
            <p className="text-muted-foreground" aria-busy="true">Conferindo o convite…</p>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={submit}>
              <div className="grid gap-1.5">
                <Label htmlFor="conv-email">E-mail</Label>
                <Input id="conv-email" type="email" autoComplete="username" value={invite.data.email} readOnly />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="conv-nome">Seu nome</Label>
                <Input id="conv-nome" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="conv-senha">Crie uma senha (8+ caracteres)</Label>
                <Input id="conv-senha" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              {error && <p role="alert" className="rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold text-ink">{error}</p>}
              <Button type="submit" size="lg" disabled={sending}>{sending ? "Entrando…" : "Entrar na família"}</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
