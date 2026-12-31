import type { ChoiceGroup } from "@app/domain";

export interface ChoiceGroupReader {
  list(): Promise<ChoiceGroup[]>;
}

export function listChoiceGroups(reader: ChoiceGroupReader) {
  return () => reader.list();
}

export type ListChoiceGroups = ReturnType<typeof listChoiceGroups>;
