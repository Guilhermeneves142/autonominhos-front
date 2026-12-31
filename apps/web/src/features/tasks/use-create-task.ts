"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateTaskInput } from "@app/application";
import { useCreateTaskAction } from "./create-task-context";

export function useCreateTask() {
  const createTask = useCreateTaskAction();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
}
