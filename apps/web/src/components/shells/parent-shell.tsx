"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CalendarDays,
  CheckCheck,
  Gift,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Mic,
  Settings,
  Settings2,
  Users,
  Baby,
} from "lucide-react";
import { AccountGate } from "@/components/app/account-gate";
import { GuardianAvatar } from "@/components/app/bits";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { apiEnabled, signOut } from "@/lib/api/client";
import { useUnreadCount } from "@/lib/data/notifications";
import { useApp } from "@/lib/store";
import { useApplyPreferences, usePreferences } from "@/lib/a11y";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/parents", label: "Painel da semana", icon: LayoutDashboard },
  { href: "/parents/approvals", label: "Fila de confirmação", icon: CheckCheck, badge: "queue" as const },
  { href: "/parents/tasks", label: "Tarefas", icon: ListTodo },
  { href: "/parents/rewards", label: "Recompensas", icon: Gift },
  { href: "/parents/agenda", label: "Agenda escolar", icon: CalendarDays },
  { href: "/parents/family", label: "Família", icon: Users },
  { href: "/parents/notifications", label: "Notificações", icon: Bell, badge: "notif" as const },
  { href: "/parents/preferences", label: "Acessibilidade", icon: Settings2 },
  { href: "/parents/settings", label: "Configurações", icon: Settings },
  { href: "/parents/agent", label: "Agente", icon: Mic },
];

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const queue = useApp((s) => s.occurrences.filter((o) => o.status === "submitted").length);
  const unread = useUnreadCount();
  return (
    <nav aria-label="Área dos pais" className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon, badge }) => {
        const active = href === "/parents" ? pathname === "/parents" : pathname.startsWith(href);
        const count = badge === "queue" ? queue : badge === "notif" ? unread : 0;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-full border-2 px-3.5 font-bold outline-none transition-all focus-visible:ring-4 focus-visible:ring-ring/40",
              active ? "border-ink bg-highlight text-on-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent text-foreground hover:border-ink/20 hover:bg-muted",
            )}
          >
            <Icon className="size-5" aria-hidden />
            <span className="flex-1">{label}</span>
            {count > 0 && (
              <span
                className={cn("min-w-6 rounded-full border-2 border-ink bg-orange px-1.5 text-center font-mono text-xs font-bold leading-5 text-ink")}
                aria-label={`${count} pendentes`}
              >
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function ParentShell(props: { children: React.ReactNode }) {
  return (
    <AccountGate area="guardian">
      <Shell {...props} />
    </AccountGate>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const guardian = useApp((s) => s.guardians.find((g) => g.id === s.currentGuardianId)!);
  const forgetAccount = useApp((s) => s.reset);
  const familyName = useApp((s) => s.family.name);
  const prefs = usePreferences(guardian.id);
  useApplyPreferences(prefs);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  if (leaving) return null;

  const footer = (
    <div className="mt-auto flex flex-col gap-3 border-t-2 border-dashed border-ink/20 pt-4">
      <Button variant="outline" onClick={() => router.push("/profiles")}>
        <Baby /> Abrir modo criança
      </Button>
      <div className="flex items-center gap-3 px-1">
        <GuardianAvatar guardian={guardian} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{guardian.name}</p>
          <p className="truncate text-xs text-muted-foreground">{familyName}</p>
        </div>
        <Button variant="ghost" size="icon" aria-label="Sair"
          onClick={async () => {
            if (apiEnabled) {
              await signOut();
              // Some com a tela antes de apagar os dados que ela ainda está lendo.
              setLeaving(true);
              forgetAccount();
              queryClient.clear();
            }
            router.push("/");
          }}
        >
          <LogOut />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <a href="#conteudo" className="sr-only z-50 rounded bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Pular para o conteúdo
      </a>
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col gap-6 border-r-2 border-ink bg-card p-4 lg:flex">
        <Link href="/parents" className="px-2 pt-2 outline-none focus-visible:ring-4 focus-visible:ring-ring/40 rounded-xl">
          <Logo />
        </Link>
        <Nav />
        {footer}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b-2 border-ink bg-card px-4 py-2 lg:hidden">
          <Button variant="ghost" size="icon" aria-label="Abrir menu" onClick={() => setOpen(true)}>
            <Menu />
          </Button>
          <Logo />
        </header>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="left" className="flex w-72 flex-col gap-4 p-4">
            <SheetHeader className="p-0">
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <Nav onNavigate={() => setOpen(false)} />
            {footer}
          </SheetContent>
        </Sheet>
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-10 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
