// Fala e escuta do navegador (Web Speech API), em pt-BR. Sem dependência externa.
// Chrome/Edge reconhecem fala; Safari e Firefox variam: `speechSupport()` diz o que há, e a tela sempre oferece texto.

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionCtor = new () => RecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechSupport() {
  return {
    listen: recognitionCtor() !== null,
    speak: typeof window !== "undefined" && "speechSynthesis" in window,
  };
}

const VOICE_KEY = "agent-voice";

/** Pontua uma voz: as "neurais" do navegador (Edge Online/Natural, Google, Apple) soam bem mais humanas que as locais. */
function voiceScore(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let score = 0;
  if (v.lang.toLowerCase().startsWith("pt-br")) score += 100;
  else if (v.lang.toLowerCase().startsWith("pt")) score += 40;
  else return -1;
  if (/natural|neural|online/.test(n)) score += 60; // Edge: "Microsoft Francisca Online (Natural)"
  if (/google/.test(n)) score += 40;
  if (/francisca|thalita|antonio|luciana|felipe|fernanda/.test(n)) score += 15;
  if (!v.localService) score += 10;
  return score;
}

export function portugueseVoices(): SpeechSynthesisVoice[] {
  if (!speechSupport().speak) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => voiceScore(v) >= 0)
    .sort((a, b) => voiceScore(b) - voiceScore(a));
}

export function savedVoiceName(): string | null {
  return typeof window === "undefined" ? null : window.localStorage.getItem(VOICE_KEY);
}
export function saveVoiceName(name: string) {
  window.localStorage.setItem(VOICE_KEY, name);
}

function chosenVoice(): SpeechSynthesisVoice | undefined {
  const list = portugueseVoices();
  const saved = savedVoiceName();
  return list.find((v) => v.name === saved) ?? list[0];
}

/** Quebra em frases: o Chrome corta falas longas, e frases curtas deixam a entonação mais natural. */
function sentences(text: string): string[] {
  return text.match(/[^.!?…]+[.!?…]*/g)?.map((t) => t.trim()).filter(Boolean) ?? [text];
}

/** Fala o texto e resolve quando termina (ou quando `stopSpeaking` corta). */
export function speak(text: string, opts: { rate?: number } = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!speechSupport().speak || !text) return resolve();
    const synth = window.speechSynthesis;
    synth.cancel();
    const parts = sentences(text);
    // Alguns navegadores nunca disparam `end` (sem voz instalada, aba em segundo plano): a tela não pode travar esperando.
    const limit = setTimeout(resolve, 4000 + text.length * 120);
    let left = parts.length;
    const done = () => {
      if (--left <= 0) {
        clearTimeout(limit);
        resolve();
      }
    };
    const voice = chosenVoice();
    for (const part of parts) {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = "pt-BR";
      u.rate = opts.rate ?? 1.05;
      if (voice) u.voice = voice;
      u.onend = done;
      u.onerror = () => {
        left = 0; // cancel() dispara erro em todas as frases: encerra de uma vez
        done();
      };
      synth.speak(u);
    }
  });
}

export function stopSpeaking() {
  if (speechSupport().speak) window.speechSynthesis.cancel();
}

export type ListenHandle = { result: Promise<string>; cancel: () => void };

/** Escuta uma frase. Resolve com o texto ("" se ninguém falou). Rejeita se o microfone for negado. */
export function listen(): ListenHandle {
  const Ctor = recognitionCtor();
  if (!Ctor) return { result: Promise.reject(new Error("Este navegador não reconhece voz. Use o campo de texto.")), cancel: () => {} };
  const rec = new Ctor();
  rec.lang = "pt-BR";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  let heard = "";
  const result = new Promise<string>((resolve, reject) => {
    rec.onresult = (e) => {
      heard = Array.from(e.results).map((r) => r[0].transcript).join(" ").trim();
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") reject(new Error("O microfone está bloqueado. Libere o acesso no navegador ou use o campo de texto."));
      else if (e.error !== "no-speech" && e.error !== "aborted") reject(new Error("Não consegui ouvir. Tente de novo."));
    };
    rec.onend = () => resolve(heard);
  });
  rec.start();
  return { result, cancel: () => rec.abort() };
}

/**
 * Monitor de interrupção (barge-in) para a conversa: abre o microfone com cancelamento de eco e avisa quando a pessoa
 * começa a falar por cima do agente. Devolve a função que fecha o microfone. `null` se o acesso for negado.
 */
export async function startVoiceActivity(onVoice: () => void, onLevel?: (level: number) => void): Promise<(() => void) | null> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return null;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch {
    return null;
  }
  const ctx = new AudioContext();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const buf = new Float32Array(analyser.fftSize);
  let loudSince = 0;
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(buf);
    const rms = Math.sqrt(buf.reduce((sum, x) => sum + x * x, 0) / buf.length);
    onLevel?.(Math.min(1, rms * 8)); // 0 a 1, para o indicador da tela
    if (rms > 0.06) {
      loudSince ||= Date.now();
      if (Date.now() - loudSince > 250) {
        loudSince = 0;
        onVoice();
      }
    } else loudSince = 0;
  }, 50);
  return () => {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
    void ctx.close();
  };
}
