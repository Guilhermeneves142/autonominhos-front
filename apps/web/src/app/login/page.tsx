"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { DEFAULT_PREFERENCES } from "@app/domain";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApplyPreferences } from "@/lib/a11y";
import { apiEnabled, signIn } from "@/lib/api/client";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  // Só a demo vem preenchida; com a API a conta é de verdade.
  const [email, setEmail] = useState(apiEnabled ? "" : "marina@exemplo.com");
  const [password, setPassword] = useState(apiEnabled ? "" : "demo1234");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useApplyPreferences(DEFAULT_PREFERENCES);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apiEnabled) {
      setSending(true);
      setError(null);
      try {
        await signIn({ email, password });
      } catch (cause) {
        setError((cause as Error).message);
        setSending(false);
        return;
      }
      queryClient.clear();
    }
    router.push("/parents");
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Logo compact className="mb-2" />
          <CardTitle className="text-3xl font-extrabold">Entrar como <span className="mark">responsável</span></CardTitle>
          <CardDescription>
            {apiEnabled ? "Use o e-mail e a senha da sua conta." : "Protótipo: os campos já vêm preenchidos com uma conta de exemplo."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <div className="grid gap-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="senha">Senha</Label>
              <Input id="senha" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p role="alert" className="rounded-xl border-2 border-ink bg-orange-soft p-3 font-semibold text-ink">{error}</p>}
            <Button type="submit" size="lg" disabled={sending}>{sending ? "Entrando…" : "Entrar"}</Button>
            <p className="text-center text-sm text-muted-foreground">
              Primeiro acesso?{" "}
              <Link href="/sign-up" className="font-semibold text-primary underline-offset-4 hover:underline">
                Criar a conta da família
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
