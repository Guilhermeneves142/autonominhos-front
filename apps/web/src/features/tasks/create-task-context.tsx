"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ArchiveTask, CreateTask, ListTasks, UpdateTask } from "@app/application";

const CreateTaskContext = createContext<CreateTask | null>(null);
const ListTasksContext = createContext<ListTasks | null>(null);
const UpdateTaskContext = createContext<UpdateTask | null>(null);
const ArchiveTaskContext = createContext<ArchiveTask | null>(null);

export function CreateTaskProvider({ children, createTask, listTasks, updateTask, archiveTask }: { children: ReactNode; createTask: CreateTask; listTasks: ListTasks; updateTask: UpdateTask; archiveTask: ArchiveTask }) {
  return <CreateTaskContext.Provider value={createTask}><ListTasksContext.Provider value={listTasks}><UpdateTaskContext.Provider value={updateTask}><ArchiveTaskContext.Provider value={archiveTask}>{children}</ArchiveTaskContext.Provider></UpdateTaskContext.Provider></ListTasksContext.Provider></CreateTaskContext.Provider>;
}

export function useArchiveTaskAction() {
  const action = useContext(ArchiveTaskContext);
  if (!action) throw new Error("ArchiveTaskProvider não foi configurado.");
  return action;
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
