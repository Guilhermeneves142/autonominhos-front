"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DEFAULT_PREFERENCES, FONT_SCALE, type FontLevel, type Preferences, type ReadingFont } from "@app/domain";
import { Backpack, Bath, Moon, Pencil, Sun } from "lucide-react";
import { ChildAvatar, GuardianAvatar, PageHeader } from "@/components/app/bits";
import { OptionCards } from "@/components/app/option-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { usePreferences } from "@/lib/a11y";
import { usePreferenceEditor, type SaveStatus } from "@/lib/data/preferences";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-extrabold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">{children}</CardContent>
    </Card>
  );
}

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: "Cada mudança é salva na hora",
  saving: "Salvando…",
  saved: "Salvo automaticamente",
  error: "A última mudança não foi salva",
};

/** Pré-visualização isolada: os mesmos tokens aplicados só dentro da caixa. */
function Preview({ prefs, name }: { prefs: Preferences; name: string }) {
  return (
    <div
      className={cn("rounded-2xl border-2 border-ink bg-background p-4 font-sans text-foreground shadow-[4px_4px_0_0_var(--ink-shadow)]", prefs.theme === "dark" ? "dark" : "light")}
      data-contrast={prefs.contrast}
      data-font={prefs.readingFont}
      data-spacing={prefs.extraSpacing ? "extra" : "normal"}
      style={{ fontSize: `${FONT_SCALE[prefs.fontLevel]}em` }}
      aria-label="Pré-visualização"
    >
      <p className="eyebrow text-leaf">Agora · Tarde</p>
      <div className="mt-2 flex items-center gap-3 rounded-xl border-2 border-ink bg-card p-3">
        <span aria-hidden className="inline-flex size-[2.6em] items-center justify-center rounded-xl border-2 border-ink bg-pool-soft"><Pencil className="size-[1.3em]" /></span>
        <div className="flex-1">
          <p className="text-[1.15em] font-extrabold">Lição de casa</p>
          <p className="text-[0.9em] text-muted-foreground">4 etapas · 30 minutos</p>
        </div>
      </div>
      <p className="mt-3 leading-relaxed">
        {name}, abra a agenda e veja a lição de hoje. Depois separe o material e comece pelo exercício mais fácil.
      </p>
      {prefs.complexity === "standard" && (
        <ul className="mt-3 flex flex-col gap-1 text-[0.9em] text-muted-foreground">
          <li className="flex items-center gap-2"><Backpack aria-hidden className="size-[1em]" /> 20:00 · Arrumar a mochila</li>
          <li className="flex items-center gap-2"><Bath aria-hidden className="size-[1em]" /> 20:30 · Banho e pijama</li>
        </ul>
      )}
      <div className="mt-3 rounded-full border-2 border-ink bg-highlight px-4 py-3 text-center font-extrabold text-on-highlight shadow-[3px_3px_0_0_var(--ink-shadow)]">Começar</div>
    </div>
  );
}

export default function PreferencesPage() {
  const me = useApp((s) => s.guardians.find((g) => g.id === s.currentGuardianId)!);
  const children = useApp((s) => s.children);
  const { save, status } = usePreferenceEditor();
  const [ownerId, setOwnerId] = useState(me.id);
  const prefs = usePreferences(ownerId);
  const ownerName = ownerId === me.id ? me.name : children.find((c) => c.id === ownerId)?.name ?? "";
  const update = (p: Partial<Preferences>) => save(ownerId, p);

  return (
    <>
      <PageHeader
        title="Acessibilidade e personalização"
        description="Cada pessoa da família tem as próprias preferências. As da criança valem no aparelho dela; as suas, nesta área."
      />

      <div role="tablist" aria-label="De quem são as preferências" className="mb-6 flex flex-wrap gap-2">
        {[{ id: me.id, name: `${me.name} (eu)`, child: null }, ...children.map((c) => ({ id: c.id, name: c.name, child: c }))].map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={ownerId === p.id}
            onClick={() => setOwnerId(p.id)}
            className={cn("flex min-h-11 items-center gap-2 rounded-full border-2 py-1 pr-4 pl-1.5 font-bold outline-none focus-visible:ring-4 focus-visible:ring-ring/40", ownerId === p.id ? "border-ink bg-highlight text-on-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-ink/25 bg-card hover:border-ink/60")}
          >
            {p.child ? <ChildAvatar child={p.child} size="sm" /> : <GuardianAvatar guardian={me} className="size-8 text-sm" />} {p.name}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          <Section title="Leitura" description="Tamanho do texto em 4 níveis. Multiplica o tamanho que o próprio aparelho já usa.">
            <OptionCards
              label="Tamanho do texto"
              columns={4}
              value={prefs.fontLevel}
              onChange={(v) => update({ fontLevel: v as FontLevel })}
              options={([1, 2, 3, 4] as FontLevel[]).map((l) => ({
                value: l,
                label: ["Pequeno", "Padrão", "Grande", "Muito grande"][l - 1],
                icon: <span aria-hidden style={{ fontSize: `${FONT_SCALE[l]}rem` }} className="font-extrabold">A</span>,
              }))}
            />
          </Section>

          <Section title="Cores" description="Contraste alto segue a meta de 7:1 da WCAG (AAA).">
            <OptionCards
              label="Tema"
              value={prefs.theme}
              onChange={(v) => update({ theme: v as Preferences["theme"] })}
              options={[
                { value: "light", label: "Claro", icon: <Sun aria-hidden /> },
                { value: "dark", label: "Escuro", icon: <Moon aria-hidden /> },
              ]}
            />
            <OptionCards
              label="Contraste"
              value={prefs.contrast}
              onChange={(v) => update({ contrast: v as Preferences["contrast"] })}
              options={[
                { value: "standard", label: "Contraste padrão" },
                { value: "high", label: "Contraste alto", hint: "Bordas fortes, cores puras" },
              ]}
            />
          </Section>

          <Section title="Fonte" description="Fonte de leitura facilitada. A pesquisa mostra que o espaçamento ajuda mais que a fonte — por isso as duas opções.">
            <OptionCards
              label="Fonte de leitura"
              columns={4}
              value={prefs.readingFont}
              onChange={(v) => update({ readingFont: v as ReadingFont })}
              options={[
                { value: "standard", label: "Padrão", hint: "Instrument Sans" },
                { value: "atkinson", label: "Atkinson", hint: "Alta legibilidade" },
                { value: "lexend", label: "Lexend", hint: "Leitura fluida" },
                { value: "opendyslexic", label: "OpenDyslexic", hint: "Para dislexia" },
              ]}
            />
            <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl border p-3">
              <span>
                <span className="block font-semibold">Espaçamento de leitura</span>
                <span className="text-sm text-muted-foreground">Mais espaço entre letras, palavras e linhas</span>
              </span>
              <Switch checked={prefs.extraSpacing} onCheckedChange={(v) => update({ extraSpacing: v })} />
            </label>
          </Section>

          <Section title="Complexidade da interface" description="No modo simples, cada tela mostra uma coisa por vez.">
            <OptionCards
              label="Complexidade"
              value={prefs.complexity}
              onChange={(v) => update({ complexity: v as Preferences["complexity"] })}
              options={[
                { value: "simple", label: "Simples", hint: "Uma coisa por tela" },
                { value: "standard", label: "Padrão", hint: "Visão completa" },
              ]}
            />
          </Section>

          <Section title="Modo baixo estímulo" description="Menos movimento e silêncio. Também respeitamos o 'reduzir movimento' do sistema.">
            <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl border p-3">
              <span>
                <span className="block font-semibold">Reduzir movimento</span>
                <span className="text-sm text-muted-foreground">Sem animações nem confete</span>
              </span>
              <Switch checked={prefs.reducedMotion} onCheckedChange={(v) => update({ reducedMotion: v })} />
            </label>
            <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl border p-3">
              <span>
                <span className="block font-semibold">Sons</span>
                <span className="text-sm text-muted-foreground">Sons curtos ao concluir etapas</span>
              </span>
              <Switch checked={prefs.sounds} onCheckedChange={(v) => update({ sounds: v })} />
            </label>
          </Section>
        </div>

        <aside className="xl:sticky xl:top-6 xl:self-start">
          <Card>
            <CardHeader className="flex flex-row items-center gap-3">
              {ownerId !== me.id && children.find((c) => c.id === ownerId) && <ChildAvatar child={children.find((c) => c.id === ownerId)!} />}
              <div>
                <CardTitle className="font-extrabold">Como {ownerName} vai ver</CardTitle>
                <CardDescription>Pré-visualização ao vivo</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Preview prefs={prefs} name={ownerName.replace(" (eu)", "")} />
              <p className="text-xs text-muted-foreground" aria-live="polite">
                {STATUS_TEXT[status]}{ownerId === me.id && status === "saved" ? " e aplicado agora nesta tela" : ""}.
              </p>
              <Button variant="outline" onClick={() => { update(DEFAULT_PREFERENCES); toast("Preferências restauradas"); }}>
                Restaurar padrão
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
