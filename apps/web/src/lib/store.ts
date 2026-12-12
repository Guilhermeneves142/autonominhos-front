"use client";

// O estado do protótipo mora em @app/store (compartilhado com o app Expo).
// Aqui só ligamos a persistência da Web: localStorage.
import { connectStorage, useApp } from "@app/store";

if (typeof window !== "undefined") connectStorage(window.localStorage);

export { useApp };
export type { AppState } from "@app/store";
