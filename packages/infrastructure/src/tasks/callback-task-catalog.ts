import type { CreatedTaskTemplate, TaskCatalog } from "@app/application";

export class CallbackTaskCatalog implements TaskCatalog {
  constructor(
    private readonly addTask: (task: CreatedTaskTemplate) => void,
    private readonly archiveTask: (id: string) => void,
  ) {}

  add(task: CreatedTaskTemplate) {
    this.addTask(task);
  }

  archive(id: string) {
    this.archiveTask(id);
  }
}
