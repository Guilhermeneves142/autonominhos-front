import type { CreatedTaskTemplate, TaskCatalog } from "@app/application";

export class CallbackTaskCatalog implements TaskCatalog {
  constructor(private readonly addTask: (task: CreatedTaskTemplate) => void) {}

  add(task: CreatedTaskTemplate) {
    this.addTask(task);
  }
}
