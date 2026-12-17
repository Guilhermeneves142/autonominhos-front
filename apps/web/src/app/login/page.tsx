"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
  const [email, setEmail] = useState("marina@exemplo.com");
  const [password, setPassword] = useState(apiEnabled ? "autonominhos123" : "demo1234") // senha do seed de desenvolvimento do back;
  const queryClient = useQueryClient();
  const [sending, setSending] = useState(false);
  useApplyPreferences(DEFAULT_PREFERENCES);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Logo compact className="mb-2" />
          <CardTitle className="text-3xl font-extrabold">Entrar como <span className="mark">responsável</span></CardTitle>
          <CardDescription>
            Protótipo: os campos já vêm preenchidos com uma conta de exemplo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (apiEnabled) {
                setSending(true);
                try {
                  await signIn(email, password);
                } catch (error) {
                  toast.error((error as Error).message);
                  return;
                } finally {
                  setSending(false);
                }
                queryClient.clear();
              }
              router.push("/parents");
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="senha">Senha</Label>
              <Input id="senha" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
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
