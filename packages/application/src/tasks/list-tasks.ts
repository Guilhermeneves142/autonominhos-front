import type { TaskTemplate } from "@app/domain";

export interface ListTasksInput {
  childId?: string;
  archived?: boolean;
}

export interface TaskReader {
  list(input: ListTasksInput): Promise<TaskTemplate[]>;
}

export function listTasks(reader: TaskReader) {
  return (input: ListTasksInput = {}) => reader.list(input);
}

export type ListTasks = ReturnType<typeof listTasks>;
