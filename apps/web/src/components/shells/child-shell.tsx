"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarHeart, Gift, Lock, Sprout, Star } from "lucide-react";
import { AccountGate } from "@/components/app/account-gate";
import { ChildAvatar } from "@/components/app/bits";
import { PinDialog } from "@/components/app/pin-dialog";
import { Button } from "@/components/ui/button";
import { useApplyPreferences, usePreferences } from "@/lib/a11y";
import { sessionRole } from "@/lib/api/client";
import { usePoints } from "@/lib/data/rewards";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/child", label: "Meu dia", icon: CalendarHeart },
  { href: "/child/progress", label: "Progresso", icon: Sprout },
  { href: "/child/store", label: "Loja", icon: Gift },
];

function Points({ childId }: { childId: string }) {
  const points = usePoints(childId);
  return (
    <Link
      href="/child/store"
      className="flex min-h-11 items-center gap-1.5 rounded-full border-2 border-ink bg-highlight px-4 font-mono font-bold text-on-highlight shadow-[2px_2px_0_0_var(--ink-shadow)] outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
      aria-label={points === null ? "Abrir a loja" : `${points} pontos. Abrir a loja`}
    >
      <Star aria-hidden className="size-4 fill-current" /> {points ?? "…"}
    </Link>
  );
}

export function ChildShell(props: { children: React.ReactNode }) {
  return (
    <AccountGate area="child">
      <Shell {...props} />
    </AccountGate>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const childId = useApp((s) => s.activeChildId);
  const child = useApp((s) => s.children.find((c) => c.id === s.activeChildId));
  const prefs = usePreferences(childId);
  useApplyPreferences(prefs);
  const [pinOpen, setPinOpen] = useState(false);
  // No aparelho pareado não há área dos pais para onde sair.
  const ownDevice = sessionRole() === "child";
  const inTask = pathname.startsWith("/child/task");

  useEffect(() => {
    if (!child) router.replace("/profiles");
  }, [child, router]);
  if (!child || !childId) return null;

  return (
    <div className="flex min-h-dvh flex-col">
      {!inTask && (
        <header className="sticky top-0 z-30 border-b-2 border-ink bg-card">
          <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-2">
            <ChildAvatar child={child} size="md" />
            <span className="flex-1 font-display text-xl font-extrabold">{child.name}</span>
            <Points childId={childId} />
            {!ownDevice && (
              <Button variant="outline" size="icon-lg" aria-label="Sair (pede o PIN do responsável)" onClick={() => setPinOpen(true)}>
                <Lock />
              </Button>
            )}
          </div>
        </header>
      )}

      <main id="conteudo" className={cn("mx-auto w-full max-w-3xl flex-1 px-4", inTask ? "py-4" : "pt-5 pb-28")}>
        {children}
      </main>

      {!inTask && (
        <nav aria-label="Navegação da criança" className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-card">
          <ul className="mx-auto grid max-w-3xl grid-cols-3 gap-2 p-2">
            {NAV.map((n) => {
              const active = n.href === "/child" ? pathname === "/child" : pathname.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 font-bold outline-none focus-visible:ring-4 focus-visible:ring-ring/40",
                      active ? "border-ink bg-highlight text-on-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent hover:bg-muted",
                    )}
                  >
                    <n.icon aria-hidden className="size-6" strokeWidth={2.4} />
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <PinDialog open={pinOpen} onOpenChange={setPinOpen} onSuccess={() => router.push("/parents")} />
    </div>
  );
}
