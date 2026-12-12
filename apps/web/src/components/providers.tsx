"use client";

import { useSyncExternalStore } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

/**
 * The prototype keeps everything in the browser (localStorage), so it only renders
 * after mounting — avoids a mismatch between the server HTML and the saved state.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true, // client
    () => false, // server
  );

  return (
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
  );
}
