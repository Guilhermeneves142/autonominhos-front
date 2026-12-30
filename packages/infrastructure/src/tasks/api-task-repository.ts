import type { ApiClient } from "@app/api";
import type { CreateTaskInput, TaskRepository } from "@app/application";

export class ApiTaskRepository implements TaskRepository {
  constructor(private readonly client: ApiClient) {}

  async create(input: CreateTaskInput) {
    const { data, error } = await this.client.POST("/tasks", {
      body: {
        title: input.title.trim(),
        icon: input.icon,
        category: input.category,
        steps: input.steps,
        weekdays: input.weekdays,
        period: input.period,
        time: input.time,
        estimatedMinutes: input.estimatedMinutes,
        confirmationLevel: input.confirmationLevel,
        points: input.points,
        skillId: input.skillId,
        childIds: input.childIds,
        choiceGroupId: input.choiceGroupId ?? null,
      },
    });

    if (error) throw new Error(error.message);
    if (!data) throw new Error("A API não devolveu a tarefa criada.");
    return { id: data.id };
  }
}
