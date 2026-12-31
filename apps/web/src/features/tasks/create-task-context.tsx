"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { CreateTask, ListTasks, UpdateTask } from "@app/application";

const CreateTaskContext = createContext<CreateTask | null>(null);
const ListTasksContext = createContext<ListTasks | null>(null);
const UpdateTaskContext = createContext<UpdateTask | null>(null);

export function CreateTaskProvider({ children, createTask, listTasks, updateTask }: { children: ReactNode; createTask: CreateTask; listTasks: ListTasks; updateTask: UpdateTask }) {
  return <CreateTaskContext.Provider value={createTask}><ListTasksContext.Provider value={listTasks}><UpdateTaskContext.Provider value={updateTask}>{children}</UpdateTaskContext.Provider></ListTasksContext.Provider></CreateTaskContext.Provider>;
}

export function useUpdateTaskAction() {
  const action = useContext(UpdateTaskContext);
  if (!action) throw new Error("UpdateTaskProvider não foi configurado.");
  return action;
}

export function useListTasksAction() {
  const action = useContext(ListTasksContext);
  if (!action) throw new Error("ListTasksProvider não foi configurado.");
  return action;
}

export function useCreateTaskAction() {
  const action = useContext(CreateTaskContext);
  if (!action) throw new Error("CreateTaskProvider não foi configurado.");
  return action;
}
