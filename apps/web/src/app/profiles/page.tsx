"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { DEFAULT_PREFERENCES } from "@app/domain";
import { AccountGate } from "@/components/app/account-gate";
import { ChildAvatar } from "@/components/app/bits";
import { PinDialog } from "@/components/app/pin-dialog";
import { useApplyPreferences } from "@/lib/a11y";
import { useApp } from "@/lib/store";

/** Escolha de perfil no aparelho da família (estilo Netflix — ADR-0005). */
export default function ProfilesPage() {
  return (
    <AccountGate area="profiles">
      <Profiles />
    </AccountGate>
  );
}

function Profiles() {
  const router = useRouter();
  const children = useApp((s) => s.children);
  const setActiveChild = useApp((s) => s.setActiveChild);
  const [pinOpen, setPinOpen] = useState(false);
  useApplyPreferences(DEFAULT_PREFERENCES);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-12">
      <h1 className="text-center text-3xl font-extrabold sm:text-5xl">Quem vai usar <span className="mark">agora?</span></h1>
      <ul className="flex flex-wrap justify-center gap-8">
        {children.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => {
                setActiveChild(c.id);
                router.push("/child");
              }}
              className="group flex flex-col items-center gap-3 rounded-3xl p-3 outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
            >
              <ChildAvatar child={c} size="xl" className="transition-all group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[6px_6px_0_0_var(--ink-shadow)]" />
              <span className="text-2xl font-extrabold">{c.name}</span>
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => setPinOpen(true)}
            className="group flex flex-col items-center gap-3 rounded-3xl p-3 outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
          >
            <span aria-hidden className="flex size-28 items-center justify-center rounded-full border-2 border-dashed border-ink bg-card"><Lock className="size-12" /></span>
            <span className="text-2xl font-extrabold">Responsável</span>
          </button>
        </li>
      </ul>
      <p className="max-w-md text-center text-sm text-muted-foreground">
        Este é o aparelho da família. No celular da criança, o responsável pareia o aparelho com um código e ele abre direto no perfil dela.
      </p>
      <PinDialog open={pinOpen} onOpenChange={setPinOpen} onSuccess={() => router.push("/parents")} />
    </main>
  );
}
