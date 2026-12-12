"use client";

// The prototype's state lives in @app/store (shared with the Expo app).
// Here we only wire up the Web persistence: localStorage.
import { connectStorage, useApp } from "@app/store";

if (typeof window !== "undefined") connectStorage(window.localStorage);

export { useApp };
export type { AppState } from "@app/store";
