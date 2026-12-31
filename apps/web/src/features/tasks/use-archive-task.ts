"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useArchiveTaskAction } from "./create-task-context";

export function useArchiveTask() {
  const archiveTask = useArchiveTaskAction();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archiveTask(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
}
