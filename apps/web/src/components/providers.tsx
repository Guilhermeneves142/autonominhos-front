"use client";

import { useState, useSyncExternalStore } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { archiveTask, createTask, listChildren, listChoiceGroups, listTasks, updateTask } from "@app/application";
import { ApiChildRepository, ApiChoiceGroupRepository, ApiTaskRepository, CallbackTaskCatalog, LocalChildRepository, LocalChoiceGroupRepository, LocalTaskRepository } from "@app/infrastructure";
import { CreateTaskProvider } from "@/features/tasks/create-task-context";
import { api, apiEnabled } from "@/lib/api/client";
import { useApp } from "@/lib/store";

/**
 * O protótipo guarda tudo no navegador (localStorage), então só renderiza
 * depois de montar — evita divergência entre o HTML do servidor e o estado salvo.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true, // cliente
    () => false, // servidor
  );

  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }));
  const [taskActions] = useState(() => {
    const repository = apiEnabled
      ? new ApiTaskRepository(api, useApp.getState().family.id)
      : new LocalTaskRepository(() => useApp.getState().templates);
    const childRepository = apiEnabled
      ? new ApiChildRepository(api, useApp.getState().family.id)
      : new LocalChildRepository(() => useApp.getState().children);
    const choiceGroupRepository = apiEnabled
      ? new ApiChoiceGroupRepository(api)
      : new LocalChoiceGroupRepository(() => useApp.getState().choiceGroups);
    const catalog = new CallbackTaskCatalog(
      (task) => useApp.getState().upsertTemplate(task),
      (id) => useApp.getState().archiveTemplate(id),
    );
    return {
      create: createTask(repository, catalog),
      list: listTasks(repository),
      update: updateTask(repository, catalog),
      archive: archiveTask(repository, catalog),
      children: listChildren(childRepository),
      choiceGroups: listChoiceGroups(choiceGroupRepository),
    };
  });

  return (
    <QueryClientProvider client={queryClient}>
      <CreateTaskProvider createTask={taskActions.create} listTasks={taskActions.list} updateTask={taskActions.update} archiveTask={taskActions.archive} listChildren={taskActions.children} listChoiceGroups={taskActions.choiceGroups}>
        <TooltipProvider>
          {mounted ? (
            children
          ) : (
            <div className="flex min-h-dvh items-center justify-center text-muted-foreground" aria-busy="true">
              Carregando…
            </div>
          )}
          <Toaster position="top-center" closeButton />
        </TooltipProvider>
      </CreateTaskProvider>
    </QueryClientProvider>
  );
}






