"use client";

import { useMutation } from "@tanstack/react-query";
import type { CreateTaskInput } from "@app/application";
import { useCreateTaskAction } from "./create-task-context";

export function useCreateTask() {
  const createTask = useCreateTaskAction();
  return useMutation({ mutationFn: (input: CreateTaskInput) => createTask(input) });
}
