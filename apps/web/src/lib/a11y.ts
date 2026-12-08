"use client";

import { useEffect } from "react";
import { DEFAULT_PREFERENCES, FONT_SCALE, type Preferences } from "@app/domain";
import { useApp } from "./store";

/** Preferências de quem está usando a tela agora (responsável ou criança). */
export function usePreferences(ownerId: string | null | undefined): Preferences {
  return useApp((s) => (ownerId ? s.preferences[ownerId] : undefined)) ?? DEFAULT_PREFERENCES;
}

/**
 * "Motor de tema" (ADR-0008): converte preferências em atributos no <html>,
 * que o globals.css traduz em tokens (fonte, contraste, espaçamento, movimento).
 */
export function useApplyPreferences(prefs: Preferences) {
  useEffect(() => {
    const html = document.documentElement;
    html.style.setProperty("--font-scale", String(FONT_SCALE[prefs.fontLevel]));
    html.classList.toggle("dark", prefs.theme === "escuro");
    html.dataset.contrast = prefs.contrast;
    html.dataset.font = prefs.readingFont;
    html.dataset.spacing = prefs.extraSpacing ? "extra" : "normal";
    html.dataset.motion = prefs.reducedMotion ? "reduzido" : "normal";
    html.dataset.density = prefs.complexity;
  }, [prefs]);
}

/** Porta de som (ADR-0009): não toca nada se os sons estiverem desligados. */
export function playCue(prefs: Preferences, cue: "ok" | "done" | "tap") {
  if (!prefs.sounds || typeof window === "undefined") return;
  try {
    const ctx = new AudioContext();
    const notes = cue === "done" ? [523, 659, 784] : cue === "ok" ? [440, 554] : [660];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.12 + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.3);
    });
  } catch {
    /* sem áudio disponível */
  }
}
