"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, unwrap } from "@/lib/api/client";

const KEY = ["agent", "settings"];

/** Chave da Anthropic da família: fica cifrada no banco; aqui só se vê os 4 últimos caracteres. */
export function AgentKeyCard() {
  const queryClient = useQueryClient();
  const [apiKey, setApiKey] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const settings = useQuery({ queryKey: KEY, queryFn: () => unwrap(api.GET("/agent/settings")) });

  const save = useMutation({
    mutationFn: (value: string) => unwrap(api.PUT("/agent/settings/api-key", { body: { apiKey: value } })),
    onSuccess: (data) => {
      queryClient.setQueryData(KEY, data);
      setApiKey("");
      setProblem(null);
    },
    onError: (e) => setProblem(e instanceof Error ? e.message : "Não consegui salvar a chave."),
  });
  const remove = useMutation({
    mutationFn: () => unwrap(api.DELETE("/agent/settings/api-key")),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
    onError: (e) => setProblem(e instanceof Error ? e.message : "Não consegui remover a chave."),
  });

  const configured = settings.data?.configured ?? false;
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-extrabold">
          <KeyRound className="size-5" aria-hidden /> Chave da IA
        </CardTitle>
        <CardDescription>
          {configured
            ? `Salva para a família (termina em ${settings.data?.last4}). Modelo: Claude Sonnet.`
            : "Cole a chave da Anthropic para ligar o agente. Ela é guardada cifrada para a sua família e nunca volta para a tela."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(apiKey.trim());
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="agent-api-key">{configured ? "Trocar a chave" : "Chave da Anthropic"}</Label>
            <Input
              id="agent-api-key"
              type="password"
              autoComplete="off"
              placeholder="sk-ant-…"
              required
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
          {problem && (
            <p role="alert" className="font-bold text-destructive">
              {problem}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="lg" disabled={save.isPending || !apiKey.trim()}>
              {save.isPending ? "Salvando…" : configured ? "Trocar chave" : "Salvar chave"}
            </Button>
            {configured && (
              <Button type="button" variant="outline" size="lg" disabled={remove.isPending} onClick={() => remove.mutate()}>
                Remover chave
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
