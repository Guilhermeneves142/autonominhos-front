import type { Child } from "@app/domain";

export interface ChildReader {
  list(): Promise<Child[]>;
}

export function listChildren(reader: ChildReader) {
  return () => reader.list();
}

export type ListChildren = ReturnType<typeof listChildren>;
