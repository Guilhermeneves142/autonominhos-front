import type { TaskTemplate } from "@app/domain";

export type CreateTaskInput = Omit<TaskTemplate, "id" | "familyId" | "archived">;
export type UpdateTaskInput = CreateTaskInput & { id: string };
export type CreatedTaskTemplate = CreateTaskInput & { id: string };

export interface CreatedTask {
  id: string;
}

export interface TaskRepository {
  create(input: CreateTaskInput): Promise<CreatedTask>;
  update(input: UpdateTaskInput): Promise<CreatedTask>;
  archive(id: string): Promise<CreatedTask>;
}

/** Atualiza a projeção local da tarefa após uma gravação bem-sucedida. */
export interface TaskCatalog {
  add(task: CreatedTaskTemplate): void;
  archive(id: string): void;
}

export function createTask(repository: TaskRepository, catalog: TaskCatalog) {
  return async (input: CreateTaskInput) => {
    const created = await repository.create(input);
    catalog.add({ ...input, id: created.id });
    return created;
  };
}

export type CreateTask = ReturnType<typeof createTask>;
