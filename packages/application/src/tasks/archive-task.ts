import type { TaskCatalog, TaskRepository } from "./create-task";

export function archiveTask(repository: TaskRepository, catalog: TaskCatalog) {
  return async (id: string) => {
    const archived = await repository.archive(id);
    catalog.archive(archived.id);
    return archived;
  };
}

export type ArchiveTask = ReturnType<typeof archiveTask>;
