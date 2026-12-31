"use client";

import { useQuery } from "@tanstack/react-query";
import { useListChoiceGroupsAction } from "./create-task-context";

export function useChoiceGroups() {
  const listChoiceGroups = useListChoiceGroupsAction();
  return useQuery({
    queryKey: ["choice-groups"],
    queryFn: () => listChoiceGroups(),
  });
}
