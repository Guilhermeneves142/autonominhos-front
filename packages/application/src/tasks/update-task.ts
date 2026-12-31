import type { TaskRepository, TaskCatalog, UpdateTaskInput } from "./create-task";

export function updateTask(repository: TaskRepository, catalog: TaskCatalog) {
  return async (input: UpdateTaskInput) => {
    const updated = await repository.update(input);
    catalog.add({ ...input, id: updated.id });
    return updated;
  };
}

export type UpdateTask = ReturnType<typeof updateTask>;
