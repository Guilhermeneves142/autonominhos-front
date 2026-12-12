"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Gift, ListTodo, PartyPopper, Plus, Smartphone, Sprout, Trash2, TreeDeciduous } from "lucide-react";
import { toast } from "sonner";
import { CHILD_AVATARS, DEFAULT_PREFERENCES, type IconName, type Preferences } from "@app/domain";
import { childColors } from "@app/tokens";
import { AppIcon } from "@/components/app/icon";
import { Logo } from "@/components/app/logo";
import { OptionCards } from "@/components/app/option-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApplyPreferences } from "@/lib/a11y";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

const COLORS = childColors;
const STEPS = ["Sua conta", "Filhos", "Do jeito de cada um", "Pronto"] as const;

type Draft = {
  key: string;
  name: string;
  age: number;
  grade: string;
  avatar: IconName;
  prefs: Pick<Preferences, "complexity" | "fontLevel" | "reducedMotion" | "sounds">;
};

const newDraft = (i: number): Draft => ({
  key: crypto.randomUUID(),
  name: "",
  age: 8,
  grade: "",
  avatar: CHILD_AVATARS[i % CHILD_AVATARS.length],
  prefs: { complexity: "standard", fontLevel: 1, reducedMotion: false, sounds: true },
});

/**
 * Primeiro acesso: só o responsável cria a conta e configura a família
 * (a criança nunca se cadastra sozinha — ver ADR de privacidade/ECA Digital).
 */
export default function SignupPage() {
  const router = useRouter();
  const addChild = useApp((s) => s.addChild);
  const setPreferences = useApp((s) => s.setPreferences);
  useApplyPreferences(DEFAULT_PREFERENCES);

  const [step, setStep] = useState(0);
  const [account, setAccount] = useState({ name: "", family: "", email: "", password: "", consent: false });
  const [kids, setKids] = useState<Draft[]>([newDraft(3)]);

  const updateKid = (key: string, patch: Partial<Draft>) => setKids((ks) => ks.map((k) => (k.key === key ? { ...k, ...patch } : k)));
  const updatePrefs = (key: string, patch: Partial<Draft["prefs"]>) =>
    setKids((ks) => ks.map((k) => (k.key === key ? { ...k, prefs: { ...k.prefs, ...patch } } : k)));

  const validate = () => {
    if (step === 0) {
      if (!account.name.trim() || !account.email.includes("@") || account.password.length < 8) return "Preencha nome, e-mail e uma senha com 8+ caracteres";
      if (!account.consent) return "É preciso aceitar o consentimento como responsável legal";
    }
    if (step === 1 && kids.some((k) => !k.name.trim())) return "Dê um nome para cada filho";
    return null;
  };

  const next = () => {
    const error = validate();
    if (error) return toast.error(error);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const finish = () => {
    const year = new Date().getFullYear();
    kids.forEach((k, i) => {
      addChild({ name: k.name.trim(), birthYear: year - k.age, grade: k.grade || "—", avatar: k.avatar, color: COLORS[i % COLORS.length] });
      const created = useApp.getState().children.at(-1);
      if (created) setPreferences(created.id, k.prefs);
    });
    toast.success("Família pronta! Agora é criar as primeiras tarefas.");
    router.push("/parents/tasks");
  };

  return (
    <main className="flex flex-1 justify-center px-4 py-10">
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <Logo />
        <div>
          <Link href="/login" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            ← Já tenho conta
          </Link>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Criar a conta da <span className="mark">família</span></h1>
          <p className="text-muted-foreground">Leva uns 3 minutos. Dá para mudar tudo depois.</p>
        </div>

        <ol className="grid grid-cols-4 gap-2" aria-label="Etapas">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined} className="flex flex-col gap-1.5">
              <span className={cn("h-3 rounded-full border-2 border-ink", i <= step ? "bg-highlight" : "bg-card")} />
              <span className={cn("font-mono text-[0.7rem] font-semibold uppercase sm:text-xs", i === step ? "text-foreground" : "text-muted-foreground")}>
                {i + 1}. {label}
              </span>
            </li>
          ))}
        </ol>

        <Card>
          {step === 0 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl font-extrabold">Quem é o responsável?</CardTitle>
                <CardDescription>Outros responsáveis (outro pai/mãe, avós) podem ser convidados depois, em Família.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label htmlFor="cad-nome">Seu nome</Label>
                    <Input id="cad-nome" autoComplete="name" value={account.name} onChange={(e) => setAccount({ ...account, name: e.target.value })} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="cad-familia">Nome da família</Label>
                    <Input id="cad-familia" placeholder="Ex.: Família Andrade" value={account.family} onChange={(e) => setAccount({ ...account, family: e.target.value })} />
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="cad-email">E-mail</Label>
                  <Input id="cad-email" type="email" autoComplete="email" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="cad-senha">Senha (8+ caracteres)</Label>
                  <Input id="cad-senha" type="password" autoComplete="new-password" value={account.password} onChange={(e) => setAccount({ ...account, password: e.target.value })} />
                </div>
                <label className="flex items-start gap-3 rounded-xl border p-3 text-sm">
                  <input type="checkbox" className="mt-0.5 size-5 accent-[var(--primary)]" checked={account.consent} onChange={(e) => setAccount({ ...account, consent: e.target.checked })} />
                  <span>
                    Sou o responsável legal e autorizo o uso dos dados das crianças <strong>só para a rotina da família</strong> — sem anúncios,
                    sem perfil público e com exclusão quando eu pedir (LGPD art. 14 / ECA Digital).
                  </span>
                </label>
              </CardContent>
            </>
          )}

          {step === 1 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl font-extrabold">Quem são as crianças?</CardTitle>
                <CardDescription>Cada filho tem a própria rotina, pontos e jeito de ver o app.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {kids.map((k, i) => (
                  <fieldset key={k.key} className="flex flex-col gap-3 rounded-2xl border p-4">
                    <legend className="px-1 font-bold">{k.name || `Filho ${i + 1}`}</legend>
                    <div role="radiogroup" aria-label="Avatar" className="flex flex-wrap gap-1.5">
                      {CHILD_AVATARS.map((a) => (
                        <button
                          key={a}
                          type="button"
                          role="radio"
                          aria-checked={k.avatar === a}
                          onClick={() => updateKid(k.key, { avatar: a })}
                          aria-label={a}
                          className={cn("flex size-11 items-center justify-center rounded-full border-2 outline-none focus-visible:ring-4 focus-visible:ring-ring/40 [&_svg]:size-5.5", k.avatar === a ? "border-ink bg-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent hover:bg-muted")}
                        >
                          <AppIcon name={a} />
                        </button>
                      ))}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-[1fr_100px_1fr]">
                      <div className="grid gap-1.5">
                        <Label htmlFor={`kid-nome-${k.key}`}>Nome ou apelido</Label>
                        <Input id={`kid-nome-${k.key}`} value={k.name} onChange={(e) => updateKid(k.key, { name: e.target.value })} />
                      </div>
                      <div className="grid gap-1.5">
                        <Label htmlFor={`kid-idade-${k.key}`}>Idade</Label>
                        <Input id={`kid-idade-${k.key}`} type="number" min={4} max={18} value={k.age} onChange={(e) => updateKid(k.key, { age: Number(e.target.value) })} />
                      </div>
                      <div className="grid gap-1.5">
                        <Label htmlFor={`kid-serie-${k.key}`}>Série</Label>
                        <Input id={`kid-serie-${k.key}`} placeholder="Ex.: 3º ano" value={k.grade} onChange={(e) => updateKid(k.key, { grade: e.target.value })} />
                      </div>
                    </div>
                    {kids.length > 1 && (
                      <Button variant="ghost" size="sm" className="self-start" onClick={() => setKids(kids.filter((x) => x.key !== k.key))}>
                        <Trash2 /> Remover
                      </Button>
                    )}
                  </fieldset>
                ))}
                <Button variant="outline" onClick={() => setKids([...kids, newDraft(kids.length + 3)])}>
                  <Plus /> Adicionar outro filho
                </Button>
              </CardContent>
            </>
          )}

          {step === 2 && (
            <>
              <CardHeader>
                <CardTitle className="text-xl font-extrabold">Do jeito de cada um</CardTitle>
                <CardDescription>Ajuste inicial de acessibilidade. Tem mais opções (tema, contraste, fonte para dislexia) em Acessibilidade.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                {kids.map((k) => (
                  <section key={k.key} aria-label={k.name} className="flex flex-col gap-3 rounded-2xl border p-4">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold">
                      <span aria-hidden className="inline-flex size-9 items-center justify-center rounded-full border-2 border-ink bg-highlight-soft"><AppIcon name={k.avatar} className="size-5" /></span> {k.name}
                    </h2>
                    <OptionCards
                      label="Como a tela aparece"
                      value={k.prefs.complexity}
                      onChange={(v) => updatePrefs(k.key, { complexity: v })}
                      options={[
                        { value: "simple", label: "Simples", hint: "Uma coisa por vez", icon: <Sprout aria-hidden /> },
                        { value: "standard", label: "Completa", hint: "Dia inteiro à vista", icon: <TreeDeciduous aria-hidden /> },
                      ]}
                    />
                    <OptionCards
                      label="Tamanho da letra"
                      columns={4}
                      value={k.prefs.fontLevel}
                      onChange={(v) => updatePrefs(k.key, { fontLevel: v })}
                      options={([1, 2, 3, 4] as const).map((n) => ({ value: n, label: ["Normal", "Maior", "Grande", "Enorme"][n - 1], icon: <span aria-hidden style={{ fontSize: `${0.8 + n * 0.2}rem` }}>Aa</span> }))}
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="flex min-h-11 items-center gap-3 rounded-xl border p-3">
                        <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={k.prefs.reducedMotion} onChange={(e) => updatePrefs(k.key, { reducedMotion: e.target.checked })} />
                        Menos movimento (baixo estímulo)
                      </label>
                      <label className="flex min-h-11 items-center gap-3 rounded-xl border p-3">
                        <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={k.prefs.sounds} onChange={(e) => updatePrefs(k.key, { sounds: e.target.checked })} />
                        Sons ligados
                      </label>
                    </div>
                  </section>
                ))}
              </CardContent>
            </>
          )}

          {step === 3 && (
            <>
              <CardHeader>
                <span aria-hidden className="inline-flex size-16 items-center justify-center rounded-2xl border-2 border-ink bg-highlight shadow-[3px_3px_0_0_var(--ink-shadow)]"><PartyPopper className="size-8" /></span>
                <CardTitle className="text-2xl font-extrabold">Tudo pronto, {account.name.split(" ")[0] || "responsável"}!</CardTitle>
                <CardDescription>Próximos passos sugeridos:</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="flex flex-col gap-3">
                  {([
                    [ListTodo, "Criar as primeiras tarefas", "Use a biblioteca por idade — já vem com passos e tempo sugerido."],
                    [Gift, "Combinar as recompensas", "Experiências em família, não objetos."],
                    [Smartphone, "Parear o aparelho da criança", "Em Família → código de 6 dígitos. A criança entra sem senha."],
                  ] as const).map(([Icon, title, desc]) => (
                    <li key={title} className="flex items-start gap-3 rounded-xl border-2 border-ink bg-card p-3">
                      <span aria-hidden className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-leaf-soft"><Icon className="size-5" /></span>
                      <span>
                        <span className="block font-bold">{title}</span>
                        <span className="text-sm text-muted-foreground">{desc}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-xs text-muted-foreground">
                  Protótipo: as crianças cadastradas entram na família de exemplo para você ver tudo funcionando junto.
                </p>
              </CardContent>
            </>
          )}
        </Card>

        <div className="flex justify-between gap-3">
          <Button variant="outline" size="lg" disabled={step === 0} onClick={() => setStep(step - 1)}>
            <ArrowLeft /> Voltar
          </Button>
          {step < STEPS.length - 1 ? (
            <Button size="lg" onClick={next}>
              Continuar <ArrowRight />
            </Button>
          ) : (
            <Button size="lg" onClick={finish}>
              <Check /> Ir para o painel
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
