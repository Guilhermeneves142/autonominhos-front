"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ArchiveTask, CreateTask, ListChildren, ListChoiceGroups, ListTasks, UpdateTask } from "@app/application";

const CreateTaskContext = createContext<CreateTask | null>(null);
const ListTasksContext = createContext<ListTasks | null>(null);
const UpdateTaskContext = createContext<UpdateTask | null>(null);
const ArchiveTaskContext = createContext<ArchiveTask | null>(null);
const ListChildrenContext = createContext<ListChildren | null>(null);
const ListChoiceGroupsContext = createContext<ListChoiceGroups | null>(null);

export function CreateTaskProvider({ children, createTask, listTasks, updateTask, archiveTask, listChildren, listChoiceGroups }: { children: ReactNode; createTask: CreateTask; listTasks: ListTasks; updateTask: UpdateTask; archiveTask: ArchiveTask; listChildren: ListChildren; listChoiceGroups: ListChoiceGroups }) {
  return <CreateTaskContext.Provider value={createTask}><ListTasksContext.Provider value={listTasks}><UpdateTaskContext.Provider value={updateTask}><ArchiveTaskContext.Provider value={archiveTask}><ListChildrenContext.Provider value={listChildren}><ListChoiceGroupsContext.Provider value={listChoiceGroups}>{children}</ListChoiceGroupsContext.Provider></ListChildrenContext.Provider></ArchiveTaskContext.Provider></UpdateTaskContext.Provider></ListTasksContext.Provider></CreateTaskContext.Provider>;
}

export function useListChoiceGroupsAction() {
  const action = useContext(ListChoiceGroupsContext);
  if (!action) throw new Error("ListChoiceGroupsProvider não foi configurado.");
  return action;
}

export function useListChildrenAction() {
  const action = useContext(ListChildrenContext);
  if (!action) throw new Error("ListChildrenProvider não foi configurado.");
  return action;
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
