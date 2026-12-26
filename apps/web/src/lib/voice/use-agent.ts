"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { freshAccessToken } from "@/lib/api/client";
import { AgentClient, AgentError, parseYesNo, type ClientOutcome } from "@app/voice-agent/client";
import {
  listen,
  portugueseVoices,
  saveVoiceName,
  savedVoiceName,
  speak,
  speechSupport,
  startVoiceActivity,
  stopSpeaking,
  type ListenHandle,
} from "./speech";

const AGENT_URL = process.env.NEXT_PUBLIC_AGENT_URL ?? "http://localhost:3334";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";
const MAX_SILENCES = 3; // na conversa: 3 silêncios seguidos encerram
const FILLER_AFTER_MS = 2500; // se o agente demora, o agente avisa que está trabalhando

export type Phase = "disconnected" | "idle" | "listening" | "thinking" | "speaking" | "confirming";
export interface Line {
  id: number;
  from: "user" | "agent";
  text: string;
}

const PHASE_LABEL: Record<Phase, string> = {
  disconnected: "Desconectado",
  idle: "Pronto para ouvir",
  listening: "Ouvindo…",
  thinking: "Pensando…",
  speaking: "Falando…",
  confirming: "Aguardando seu sim ou não",
};
export const phaseLabel = (p: Phase) => PHASE_LABEL[p];

/** "Failed to fetch" não ajuda ninguém. */
function errorText(e: unknown, fallback: string) {
  if (e instanceof TypeError) return "Não consegui falar com o agente. Ele está ligado?";
  return e instanceof Error ? e.message : fallback;
}

export function useAgent() {
  const client = useRef(new AgentClient(AGENT_URL));
  const sessionId = useRef<string | null>(null);
  const connecting = useRef(false);
  const handle = useRef<ListenHandle | null>(null);
  const nextId = useRef(1);
  const phaseRef = useRef<Phase>("disconnected");
  const callRef = useRef(false);
  const silences = useRef(0);
  const stopMonitor = useRef<(() => void) | null>(null);
  const sendRef = useRef<(text: string) => Promise<void>>(async () => {}); // hear e send se chamam: a ref quebra o ciclo
  const [phase, setPhaseState] = useState<Phase>("disconnected");
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [calling, setCalling] = useState(false);
  const [level, setLevel] = useState(0);
  const [voices, setVoices] = useState<{ name: string }[]>([]);
  const [voiceName, setVoiceName] = useState<string | null>(null);
  const support = speechSupport();

  /** Manda o token atual da web a cada fala e, se o servidor esqueceu a conversa, abre outra sem incomodar a pessoa. */
  const exchange = useCallback(async (call: (id: string, token: string) => Promise<ClientOutcome>, canRepeat: boolean): Promise<ClientOutcome> => {
    const token = await freshAccessToken();
    if (!token) throw new Error("Sua sessão acabou. Entre de novo para falar com o agente.");
    try {
      return await call(sessionId.current!, token);
    } catch (e) {
      if (!(e instanceof AgentError) || e.code !== "NOT_FOUND") throw e;
      sessionId.current = (await client.current.start({ accessToken: token })).sessionId;
      if (canRepeat) return call(sessionId.current, token);
      return { type: "error", message: "Ficamos um tempo parados e eu recomecei a conversa. Pode repetir o pedido?" };
    }
  }, []);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  // As vozes do navegador chegam de forma assíncrona.
  useEffect(() => {
    if (!support.speak) return;
    const load = () => {
      const list = portugueseVoices();
      setVoices(list.map((v) => ({ name: v.name })));
      setVoiceName(savedVoiceName() ?? list[0]?.name ?? null);
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [support.speak]);

  const chooseVoice = useCallback((name: string) => {
    saveVoiceName(name);
    setVoiceName(name);
    void speak("Olá! Assim é a minha voz.");
  }, []);

  const add = useCallback((from: Line["from"], text: string) => {
    setLines((l) => [...l, { id: nextId.current++, from, text }]);
  }, []);

  const say = useCallback(async (text: string) => {
    add("agent", text);
    setPhase("speaking");
    await speak(text);
  }, [add, setPhase]);

  const endCall = useCallback((message?: string) => {
    callRef.current = false;
    setCalling(false);
    setLevel(0);
    stopMonitor.current?.();
    stopMonitor.current = null;
    handle.current?.cancel();
    stopSpeaking();
    setPhase(sessionId.current ? "idle" : "disconnected");
    if (message) add("agent", message);
  }, [add, setPhase]);

  /** Trata a resposta do agente. Devolve `true` se o turno terminou (falso: esperando o sim/não nos botões). */
  const handleOutcome = useCallback(async (first: ClientOutcome): Promise<boolean> => {
    let outcome = first;
    while (outcome.type === "confirm") {
      setQuestion(outcome.question);
      setPhase("confirming");
      add("agent", outcome.question);
      await speak(outcome.question);
      let ok: boolean | null = null;
      if (support.listen) {
        try {
          ok = parseYesNo(await listen().result);
        } catch {
          ok = null;
        }
      }
      if (ok === null) return false; // sem entender: os botões Sim/Não continuam na tela, com o foco em "Sim"
      setQuestion(null);
      setPhase("thinking");
      const yes = ok;
      outcome = await exchange((id, token) => client.current.answer(id, yes, token), false);
    }
    setQuestion(null);
    await say(outcome.type === "reply" ? outcome.reply : outcome.message);
    setPhase("idle");
    return true;
  }, [add, exchange, say, setPhase, support.listen]);

  /** Escuta uma fala; na conversa, repete sozinho depois de cada resposta. */
  const hear = useCallback(async (): Promise<void> => {
    if (!sessionId.current) return;
    for (;;) {
      stopSpeaking();
      setError(null);
      setPhase("listening");
      let heard = "";
      try {
        handle.current = listen();
        heard = await handle.current.result;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Não consegui ouvir.");
        if (callRef.current) endCall();
        else setPhase("idle");
        return;
      }
      if (heard) {
        silences.current = 0;
        return sendRef.current(heard);
      }
      if (!callRef.current) {
        setError("Não ouvi nada. Aperte o botão e fale de novo.");
        return setPhase("idle");
      }
      if (++silences.current >= MAX_SILENCES) {
        return endCall("Não ouvi mais nada, então encerrei a conversa. Toque em Conversar quando quiser voltar.");
      }
      // silêncio na conversa: volta a ouvir
    }
  }, [endCall, setPhase]);

  const send = useCallback(async (text: string) => {
    if (!sessionId.current || !text.trim()) return;
    stopSpeaking();
    setError(null);
    add("user", text);
    setPhase("thinking");
    const filler = setTimeout(() => {
      if (phaseRef.current === "thinking") void speak("Um instante, já vejo isso.");
    }, FILLER_AFTER_MS);
    let finished = true;
    try {
      finished = await handleOutcome(await exchange((id, token) => client.current.say(id, text, token), true));
    } catch (e) {
      setError(errorText(e, "Algo deu errado."));
      setPhase("idle");
    } finally {
      clearTimeout(filler);
    }
    if (callRef.current && finished) await hear();
  }, [add, exchange, handleOutcome, hear, setPhase]);
  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  const answer = useCallback(async (ok: boolean) => {
    if (!sessionId.current) return;
    handle.current?.cancel();
    setQuestion(null);
    setPhase("thinking");
    let finished = true;
    try {
      finished = await handleOutcome(await exchange((id, token) => client.current.answer(id, ok, token), false));
    } catch (e) {
      setError(errorText(e, "Algo deu errado."));
      setPhase("idle");
    }
    if (callRef.current && finished) await hear();
  }, [exchange, handleOutcome, hear, setPhase]);

  /** Conversar: microfone aberto, o agente ouve, responde e volta a ouvir. Falar por cima corta a fala dele. */
  const startCall = useCallback(async () => {
    if (!sessionId.current || callRef.current) return;
    callRef.current = true;
    silences.current = 0;
    setCalling(true);
    stopMonitor.current = await startVoiceActivity(
      () => {
        if (phaseRef.current === "speaking") stopSpeaking(); // interrupção: ao calar, o laço volta a ouvir
      },
      (l) => setLevel((prev) => (Math.abs(prev - l) > 0.08 ? l : prev)), // só repinta se mudou de verdade
    );
    await hear();
  }, [hear]);

  /** Usa a sessão da própria web: não pede login de novo. */
  const connect = useCallback(async () => {
    if (connecting.current || sessionId.current) return; // abrir a página conecta uma vez só
    connecting.current = true;
    setError(null);
    try {
      const accessToken = await freshAccessToken();
      if (!accessToken) throw new Error("Entre na sua conta para falar com o agente.");
      const info = await client.current.start({ accessToken });
      sessionId.current = info.sessionId;
      setUserName(info.userName);
      await say(`Olá, ${info.userName}! Sou o agente do Autonominhos. Posso consultar e registrar tudo por você. O que você precisa?`);
      setPhase("idle");
    } catch (e) {
      setError(e instanceof TypeError ? "Não consegui falar com o agente. Ele está ligado? (pnpm --filter @app/voice-agent serve)" : e instanceof Error ? e.message : "Não consegui conectar ao agente.");
      setPhase("disconnected");
    } finally {
      connecting.current = false;
    }
  }, [say, setPhase]);

  /** Botão de falar (fora da conversa): uma fala por vez. */
  const talk = useCallback(async () => {
    if (phaseRef.current === "listening") return handle.current?.cancel();
    await hear();
  }, [hear]);

  const repeat = useCallback(async () => {
    const last = [...lines].reverse().find((l) => l.from === "agent");
    if (last) {
      setPhase("speaking");
      await speak(last.text);
      setPhase("idle");
    }
  }, [lines, setPhase]);

  useEffect(() => () => {
    callRef.current = false;
    stopMonitor.current?.();
    stopSpeaking();
  }, []);

  return { phase, lines, error, question, userName, support, calling, level, voices, voiceName, chooseVoice, connect, send, answer, talk, repeat, startCall, endCall };
}
