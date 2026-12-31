import type { ChoiceGroupReader } from "@app/application";
import type { ChoiceGroup } from "@app/domain";

export class LocalChoiceGroupRepository implements ChoiceGroupReader {
  constructor(private readonly readGroups: () => ChoiceGroup[]) {}

  async list() {
    return this.readGroups();
  }
}
