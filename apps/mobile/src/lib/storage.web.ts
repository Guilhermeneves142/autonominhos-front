// Web (expo start --web): mesmo localStorage do protótipo Next.js.
import type { StateStorage } from "zustand/middleware";

export const deviceStorage: StateStorage = typeof window !== "undefined" ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
