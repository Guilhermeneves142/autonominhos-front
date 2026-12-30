"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, Backpack, Check, RotateCcw, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_PREFERENCES } from "@app/domain";
import { ChildAvatar } from "@/components/app/bits";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { useApplyPreferences } from "@/lib/a11y";
import { apiEnabled, sessionRole } from "@/lib/api/client";
import { useApp } from "@/lib/store";

export default function Home() {
  const router = useRouter();
  const role = apiEnabled ? sessionRole() : null;
  const reset = useApp((s) => s.reset);
  const children = useApp((s) => s.children);
  useApplyPreferences(DEFAULT_PREFERENCES);

  // O aparelho pareado abre direto no dia da criança (ADR-0005).
  useEffect(() => {
    if (role === "child") router.replace("/child");
  }, [role, router]);
  if (role === "child") return null;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-6 py-10">
      <Logo />

      <header className="max-w-3xl">
        <p className="eyebrow text-leaf">Rotina · tarefas · escola · autonomia</p>
        <h1 className="mt-3 text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-6xl">
          A criança faz sozinha. <span className="mark">A família para de cobrar.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          Tarefas com passo a passo, timer visual e uma loja de experiências em família. Os pais acompanham a semana inteira sem
          virar fiscais.
        </p>
        {!apiEnabled && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex -space-x-2" aria-hidden>
              {children.map((c) => (
                <ChildAvatar key={c.id} child={c} size="md" />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">Lia, Theo e Bia já estão na demo.</p>
          </div>
        )}
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        <Link
          href={role === "guardian" ? "/parents" : "/login"}
          className="group flex flex-col rounded-3xl border-2 border-ink bg-card p-7 shadow-[6px_6px_0_0_var(--ink-shadow)] transition-all outline-none hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_var(--ink-shadow)] focus-visible:ring-4 focus-visible:ring-ring/40"
        >
          <span aria-hidden className="inline-flex size-14 items-center justify-center rounded-2xl border-2 border-ink bg-leaf-soft">
            <UsersRound className="size-7" />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">Sou responsável</h2>
          <ul className="mt-3 flex flex-col gap-1.5 text-muted-foreground">
            {["Painel da semana e fila de confirmação", "Tarefas, recompensas e agenda escolar", "Acessibilidade de cada filho"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check aria-hidden className="size-4 shrink-0 text-leaf" strokeWidth={3} /> {t}
              </li>
            ))}
          </ul>
          <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border-2 border-ink bg-highlight px-5 py-2.5 font-bold text-on-highlight shadow-[3px_3px_0_0_var(--ink-shadow)]">
            Entrar <ArrowRight aria-hidden className="size-4" />
          </span>
        </Link>

        <Link
          href="/profiles"
          className="group flex flex-col rounded-3xl border-2 border-ink bg-card p-7 shadow-[6px_6px_0_0_var(--ink-shadow)] transition-all outline-none hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_var(--ink-shadow)] focus-visible:ring-4 focus-visible:ring-ring/40"
        >
          <span aria-hidden className="inline-flex size-14 items-center justify-center rounded-2xl border-2 border-ink bg-pool-soft">
            <Backpack className="size-7" />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">Sou criança</h2>
          <ul className="mt-3 flex flex-col gap-1.5 text-muted-foreground">
            {["Meu dia, um passo de cada vez", "Timer visual e modo foco", "Progresso e loja de experiências"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check aria-hidden className="size-4 shrink-0 text-leaf" strokeWidth={3} /> {t}
              </li>
            ))}
          </ul>
          <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border-2 border-ink bg-card px-5 py-2.5 font-bold text-ink shadow-[3px_3px_0_0_var(--ink-shadow)]">
            {apiEnabled && !role ? "Digitar meu código" : "Escolher meu perfil"} <ArrowRight aria-hidden className="size-4" />
          </span>
        </Link>
      </div>

      <footer className="flex flex-col items-start gap-3 border-t-2 border-dashed border-ink/20 pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>Protótipo · Hackathon FIAP Fase 5.{!apiEnabled && " Sem backend: os dados de exemplo ficam salvos neste navegador."}</p>
        {!apiEnabled && <Button
          variant="outline"
          size="sm"
          onClick={() => {
            reset();
            toast.success("Demo reiniciada com os dados de exemplo");
          }}
        >
          <RotateCcw /> Reiniciar demo
        </Button>}
      </footer>
    </main>
  );
}
