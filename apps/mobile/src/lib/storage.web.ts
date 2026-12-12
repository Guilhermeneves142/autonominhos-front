// Web (expo start --web): same localStorage as the Next.js prototype.
import type { StateStorage } from "zustand/middleware";

export const deviceStorage: StateStorage = typeof window !== "undefined" ? window.localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} };
