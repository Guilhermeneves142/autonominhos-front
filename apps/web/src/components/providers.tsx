"use client";

import { useState, useSyncExternalStore } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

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

  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  );
}
