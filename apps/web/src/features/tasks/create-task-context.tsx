"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { CreateTask } from "@app/application";

const CreateTaskContext = createContext<CreateTask | null>(null);

export function CreateTaskProvider({ children, createTask }: { children: ReactNode; createTask: CreateTask }) {
  return <CreateTaskContext.Provider value={createTask}>{children}</CreateTaskContext.Provider>;
}

export function useCreateTaskAction() {
  const action = useContext(CreateTaskContext);
  if (!action) throw new Error("CreateTaskProvider não foi configurado.");
  return action;
}
