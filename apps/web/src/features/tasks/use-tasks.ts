"use client";

import { useQuery } from "@tanstack/react-query";
import { useListTasksAction } from "./create-task-context";

export function useTasks(childId: string) {
  const listTasks = useListTasksAction();
  return useQuery({
    queryKey: ["tasks", childId],
    queryFn: () => listTasks({ childId: childId === "todos" ? undefined : childId, archived: false }),
  });
}
