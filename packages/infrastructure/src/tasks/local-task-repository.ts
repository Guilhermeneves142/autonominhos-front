import type { CreateTaskInput, ListTasksInput, TaskReader, TaskRepository, UpdateTaskInput } from "@app/application";
import type { TaskTemplate } from "@app/domain";

/** Mantém o modo de demonstração quando NEXT_PUBLIC_API_URL não está definido. */
export class LocalTaskRepository implements TaskRepository, TaskReader {
  constructor(private readonly readTasks: () => TaskTemplate[]) {}

  async list(input: ListTasksInput) {
    return this.readTasks().filter((task) =>
      (input.archived === undefined || Boolean(task.archived) === input.archived) &&
      (!input.childId || task.childIds.includes(input.childId)),
    );
  }

  async create(_input: CreateTaskInput) {
    return { id: `t_${globalThis.crypto.randomUUID()}` };
  }

  async update(input: UpdateTaskInput) {
    return { id: input.id };
  }

  async archive(id: string) {
    return { id };
  }
}
