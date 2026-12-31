"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateTaskInput } from "@app/application";
import { useUpdateTaskAction } from "./create-task-context";

export function useUpdateTask() {
  const updateTask = useUpdateTaskAction();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateTaskInput) => updateTask(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
}
