"use client";

import { useQuery } from "@tanstack/react-query";
import { useListChildrenAction } from "./create-task-context";

export function useChildren() {
  const listChildren = useListChildrenAction();
  return useQuery({
    queryKey: ["children"],
    queryFn: () => listChildren(),
  });
}
