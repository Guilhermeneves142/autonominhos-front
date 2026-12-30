import type { TaskTemplate } from "@app/domain";

export type CreateTaskInput = Omit<TaskTemplate, "id" | "familyId" | "archived">;
export type CreatedTaskTemplate = CreateTaskInput & { id: string };

export interface CreatedTask {
  id: string;
}

export interface TaskRepository {
  create(input: CreateTaskInput): Promise<CreatedTask>;
}

/** Projeta a tarefa persistida no estado local até a leitura de tarefas usar a API. */
export interface TaskCatalog {
  add(task: CreatedTaskTemplate): void;
}

export function createTask(repository: TaskRepository, catalog: TaskCatalog) {
  return async (input: CreateTaskInput) => {
    const created = await repository.create(input);
    catalog.add({ ...input, id: created.id });
    return created;
  };
}

export type CreateTask = ReturnType<typeof createTask>;
