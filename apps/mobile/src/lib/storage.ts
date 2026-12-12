// Phone: synchronous kv-store of expo-sqlite (local persistence of the prototype).
import Storage from "expo-sqlite/kv-store";
import type { StateStorage } from "zustand/middleware";

export const deviceStorage: StateStorage = {
  getItem: (name) => Storage.getItemSync(name),
  setItem: (name, value) => Storage.setItemSync(name, value),
  removeItem: (name) => {
    Storage.removeItemSync(name);
  },
};
