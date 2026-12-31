import type { ApiClient } from "@app/api";
import type { CreateTaskInput, ListTasksInput, TaskReader, TaskRepository, UpdateTaskInput } from "@app/application";
import type { TaskTemplate } from "@app/domain";

export class ApiTaskRepository implements TaskRepository, TaskReader {
  constructor(private readonly client: ApiClient, private readonly familyId: string) {}

  async list(input: ListTasksInput): Promise<TaskTemplate[]> {
    const { data, error } = await this.client.GET("/tasks", {
      params: { query: { archived: String(input.archived ?? false), ...(input.childId ? { childId: input.childId } : {}) } },
    });
    if (error) throw new Error(error.message);
    if (!data) throw new Error("A API não devolveu a lista de tarefas.");
    return data.items.map((task) => ({
      id: task.id,
      familyId: this.familyId,
      title: task.title,
      icon: task.icon as TaskTemplate["icon"],
      category: task.category,
      steps: task.steps.map((step) => ({ ...step, icon: step.icon as TaskTemplate["steps"][number]["icon"] })),
      weekdays: task.weekdays as TaskTemplate["weekdays"],
      period: task.period,
      time: task.time,
      estimatedMinutes: task.estimatedMinutes,
      confirmationLevel: task.confirmationLevel,
      points: task.points,
      skillId: task.skillId,
      childIds: task.childIds,
      choiceGroupId: task.choiceGroupId ?? undefined,
      archived: task.archived,
    }));
  }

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

  async update(input: UpdateTaskInput) {
    const { id, ...task } = input;
    const { data, error } = await this.client.PATCH("/tasks/{id}", {
      params: { path: { id } },
      body: {
        title: task.title.trim(),
        icon: task.icon,
        category: task.category,
        steps: task.steps,
        weekdays: task.weekdays,
        period: task.period,
        time: task.time,
        estimatedMinutes: task.estimatedMinutes,
        confirmationLevel: task.confirmationLevel,
        points: task.points,
        skillId: task.skillId,
        childIds: task.childIds,
        choiceGroupId: task.choiceGroupId ?? null,
      },
    });
    if (error) throw new Error(error.message);
    if (!data) throw new Error("A API não devolveu a tarefa atualizada.");
    return { id: data.id };
  }

  async archive(id: string) {
    const { error } = await this.client.DELETE("/tasks/{id}", { params: { path: { id } } });
    if (error) throw new Error(error.message);
    return { id };
  }
}
