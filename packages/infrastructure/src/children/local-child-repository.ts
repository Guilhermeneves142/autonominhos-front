import type { ChildReader } from "@app/application";
import type { Child } from "@app/domain";

export class LocalChildRepository implements ChildReader {
  constructor(private readonly readChildren: () => Child[]) {}

  async list() {
    return this.readChildren();
  }
}
