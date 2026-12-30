import type { CreateTaskInput, TaskRepository } from "@app/application";

/** Mantém o modo de demonstração quando NEXT_PUBLIC_API_URL não está definido. */
export class LocalTaskRepository implements TaskRepository {
  async create(_input: CreateTaskInput) {
    return { id: `t_${globalThis.crypto.randomUUID()}` };
  }
}
