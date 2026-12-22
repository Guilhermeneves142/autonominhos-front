"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Mic, Repeat2, Send } from "lucide-react";
import { PageHeader } from "@/components/app/bits";
import { VoiceOrb } from "@/components/app/voice-orb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { phaseLabel, useAgent } from "@/lib/voice/use-agent";

export default function AgentPage() {
  const a = useAgent();
  const [text, setText] = useState("");
  const yesRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const connected = a.phase !== "disconnected";
  const { connect } = a;

  // Usa a sessão que a web já tem: nada de login de novo.
  useEffect(() => {
    void connect();
  }, [connect]);
  const busy = a.phase === "thinking";

  // Atalho "V" para falar (fora de campos de texto).
  useEffect(() => {
    if (!connected) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key.toLowerCase() !== "v" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      if (!a.support.listen) return;
      if (a.calling) a.endCall();
      else if (!busy) void a.startCall();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [connected, busy, a]);

  // Mensagem nova: rola até o fim, como em qualquer chat.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [a.lines.length, a.phase]);

  // Ao pedir confirmação, o foco vai para "Sim": quem usa só o teclado ou leitor de tela responde sem procurar.
  useEffect(() => {
    if (a.phase === "confirming") yesRef.current?.focus();
  }, [a.phase]);

  return (
    <>
      <PageHeader
        eyebrow="Acessibilidade"
        title="Agente Autonominhos"
        description="Converse por voz ou texto: o agente consulta e registra tudo no Autonominhos por você, sem precisar da tela."
      />

      {!connected ? (
        <div className="mx-auto flex max-w-lg flex-col gap-4">
          <p role={a.error ? "alert" : "status"} className="font-bold">
            {a.error ?? "Conectando o agente…"}
          </p>
          {a.error && (
            <Button size="lg" onClick={() => void a.connect()}>
              Tentar de novo
            </Button>
          )}
          <Link href="/parents/settings" className="font-bold underline underline-offset-4">
            Configurar a chave da IA
          </Link>
        </div>
      ) : (
        <div className="mx-auto flex max-w-2xl flex-col">
          {!a.support.listen && (
            <p role="note" className="mb-4 rounded-xl border-2 border-ink bg-orange-soft p-3 font-bold">
              Este navegador não reconhece voz. Você ainda pode escrever abaixo; o agente responde em voz.
            </p>
          )}

          {a.voices.length > 0 && (
            <details className="mb-4">
              <summary className="cursor-pointer font-bold">Voz do agente</summary>
              <div className="mt-2 flex flex-col gap-1.5">
                <Label htmlFor="agent-voice" className="sr-only">Voz do agente</Label>
                <select
                  id="agent-voice"
                  value={a.voiceName ?? ""}
                  onChange={(e) => a.chooseVoice(e.target.value)}
                  className="h-11 w-full rounded-xl border-2 border-input bg-card px-3.5 text-base outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
                >
                  {a.voices.map((v) => (
                    <option key={v.name} value={v.name}>{v.name}</option>
                  ))}
                </select>
                <p className="text-sm text-muted-foreground">Vozes &ldquo;Natural&rdquo; ou &ldquo;Online&rdquo; soam mais humanas. No Edge costumam estar disponíveis.</p>
              </div>
            </details>
          )}

          {/* Mensagens em cima, na ordem em que aconteceram */}
          <section aria-label="Conversa" className="min-h-[40dvh] pb-4">
            <ol className="flex flex-col gap-3">
              {a.lines.map((l) => (
                <li key={l.id} className={l.from === "user" ? "self-end rounded-2xl border-2 border-ink bg-card p-3" : "rounded-2xl border-2 border-ink bg-leaf-soft p-3"}>
                  <span className="eyebrow block">{l.from === "user" ? "Você" : "Agente"}</span>
                  {l.text}
                </li>
              ))}
            </ol>
            {a.lines.length > 0 && (
              <div className="mt-3 flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => void a.repeat()} disabled={busy} title="Fala de novo a última resposta do agente">
                  <Repeat2 aria-hidden /> Ouvir a última resposta de novo
                </Button>
              </div>
            )}
            <div ref={endRef} />
          </section>

          {/* Barra de escrita fixa embaixo */}
          <div className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t-2 border-ink bg-background px-4 pt-3 pb-4 sm:-mx-10 sm:px-10">
            {a.calling && a.phase !== "disconnected" ? (
              <VoiceOrb phase={a.phase} level={a.level} />
            ) : (
              <p role="status" aria-live="polite" className="eyebrow text-leaf">{phaseLabel(a.phase)}</p>
            )}

            {a.phase === "confirming" && a.question && (
              <div role="alertdialog" aria-label="Confirmação" className="flex flex-col gap-3 rounded-2xl border-2 border-ink bg-highlight-soft p-4">
                <p className="text-lg font-bold">{a.question}</p>
                <div className="flex gap-3">
                  <Button ref={yesRef} size="xl" onClick={() => void a.answer(true)}>Sim</Button>
                  <Button size="xl" variant="outline" onClick={() => void a.answer(false)}>Não</Button>
                </div>
              </div>
            )}

            {a.error && <p role="alert" className="font-bold text-destructive">{a.error}</p>}

            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const v = text;
                setText("");
                void a.send(v);
              }}
            >
              <Label htmlFor="agent-text" className="sr-only">Escrever para o agente</Label>
              <Input id="agent-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={a.calling ? "Pode falar, estou ouvindo" : "Escreva aqui"} disabled={busy || a.calling} />
              <Button
                type="button"
                variant={a.calling ? "default" : "outline"}
                size="icon-lg"
                aria-label={a.calling ? "Encerrar conversa por voz" : "Conversar por voz"}
                aria-pressed={a.calling}
                aria-keyshortcuts="V"
                disabled={!a.support.listen || (busy && !a.calling)}
                onClick={() => (a.calling ? a.endCall() : void a.startCall())}
              >
                <Mic aria-hidden />
              </Button>
              <Button type="submit" variant="outline" size="icon-lg" aria-label="Enviar" disabled={busy || a.calling || !text.trim()}>
                <Send aria-hidden />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
