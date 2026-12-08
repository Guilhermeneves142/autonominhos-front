"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

/** PIN do adulto para sair da área da criança (ADR-0005; ideia do SmartChores). */
export function PinDialog({ open, onOpenChange, onSuccess }: { open: boolean; onOpenChange: (o: boolean) => void; onSuccess: () => void }) {
  const pin = useApp((s) => s.guardianPin);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const press = (d: string) => {
    const next = (value + d).slice(0, 4);
    setValue(next);
    setError(false);
    if (next.length === 4) {
      if (next === pin) {
        setValue("");
        onSuccess();
      } else {
        setError(true);
        setValue("");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setValue(""); setError(false); onOpenChange(o); }}>
      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle>PIN do responsável</DialogTitle>
          <DialogDescription>Para sair da área da criança. No protótipo, o PIN é 1234.</DialogDescription>
        </DialogHeader>
        <div className="flex justify-center gap-3" aria-live="polite" aria-label={`${value.length} de 4 dígitos`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cn("size-4 rounded-full border-2 border-foreground", i < value.length && "bg-foreground")} />
          ))}
        </div>
        {error && <p role="alert" className="text-center text-sm font-semibold text-destructive">PIN incorreto. Tente de novo.</p>}
        <div className="grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((d) =>
            d === "" ? (
              <span key="blank" />
            ) : (
              <Button
                key={d}
                variant="outline"
                size="lg"
                className="text-xl font-bold"
                aria-label={d === "⌫" ? "Apagar" : d}
                onClick={() => (d === "⌫" ? setValue((v) => v.slice(0, -1)) : press(d))}
              >
                {d}
              </Button>
            ),
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
