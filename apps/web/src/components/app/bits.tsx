"use client";

import { Check, Circle, Hourglass, Minus, Pause, Play, RotateCcw, UsersRound, type LucideIcon } from "lucide-react";
import { STATUS_LABEL, TASK_ICON_CHOICES, type Child, type Guardian, type IconName, type TaskStatus } from "@app/domain";
import { Badge } from "@/components/ui/badge";
import { AppIcon } from "@/components/app/icon";
import { cn } from "@/lib/utils";

export function ChildAvatar({ child, size = "md", className }: { child: Pick<Child, "avatar" | "color" | "name">; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border-2 border-ink text-ink",
        size === "sm" && "size-8 [&_svg]:size-4",
        size === "md" && "size-11 [&_svg]:size-5.5",
        size === "lg" && "size-16 shadow-[3px_3px_0_0_var(--ink-shadow)] [&_svg]:size-8",
        size === "xl" && "size-28 shadow-[4px_4px_0_0_var(--ink-shadow)] [&_svg]:size-14",
        className,
      )}
      style={{ backgroundColor: `color-mix(in srgb, ${child.color} 30%, var(--card))` }}
    >
      <AppIcon name={child.avatar} />
    </span>
  );
}

export function GuardianAvatar({ guardian, className }: { guardian: Pick<Guardian, "avatar" | "name">; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-highlight font-display text-lg font-extrabold text-on-highlight", className)}>
      {guardian.avatar || guardian.name.charAt(0)}
    </span>
  );
}

const STATUS_STYLE: Record<TaskStatus, string> = {
  agendada: "bg-card text-foreground",
  em_andamento: "bg-pool-soft text-ink",
  pausada: "bg-highlight-soft text-ink",
  enviada: "bg-highlight-soft text-ink",
  tentar_de_novo: "bg-orange-soft text-ink",
  concluida: "bg-leaf-soft text-ink",
  nao_realizada: "bg-muted text-muted-foreground",
};

const STATUS_ICON: Record<TaskStatus, LucideIcon> = {
  agendada: Circle,
  em_andamento: Play,
  pausada: Pause,
  enviada: Hourglass,
  tentar_de_novo: RotateCcw,
  concluida: Check,
  nao_realizada: Minus,
};

/** Status nunca só por cor: ícone + texto (WCAG 1.4.1). */
export function StatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  const Icon = STATUS_ICON[status];
  return (
    <Badge className={cn("gap-1", STATUS_STYLE[status], className)}>
      <Icon aria-hidden strokeWidth={3} />
      {STATUS_LABEL[status]}
    </Badge>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-1 text-leaf">{eyebrow}</p>}
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink/40 bg-card/60 p-10 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-2xl border-2 border-ink bg-leaf-soft" aria-hidden>
        <Icon className="size-7" />
      </span>
      <p className="font-display text-xl font-extrabold">{title}</p>
      {children && <div className="text-muted-foreground">{children}</div>}
    </div>
  );
}

export function IconPicker({ value, onChange, label = "Ícone", choices = TASK_ICON_CHOICES }: { value: IconName; onChange: (v: IconName) => void; label?: string; choices?: IconName[] }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-8 gap-1.5">
      {choices.map((name) => (
        <button
          key={name}
          type="button"
          role="radio"
          aria-checked={value === name}
          aria-label={name}
          onClick={() => onChange(name)}
          className={cn(
            "flex size-11 items-center justify-center rounded-xl border-2 outline-none focus-visible:ring-4 focus-visible:ring-ring/40 [&_svg]:size-5.5",
            value === name ? "border-ink bg-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent hover:bg-muted",
          )}
        >
          <AppIcon name={name} />
        </button>
      ))}
    </div>
  );
}

/** Filtro por filho (Todos + cada criança), usado no painel, tarefas e agenda. */
export function ChildFilter({
  value,
  onChange,
  kids,
  label = "Filtrar por filho",
}: {
  value: string;
  onChange: (id: string) => void;
  kids: Pick<Child, "id" | "avatar" | "color" | "name">[];
  label?: string;
}) {
  const chip = (selected: boolean) =>
    cn(
      "flex min-h-11 items-center gap-2 rounded-full border-2 py-1 pr-4 pl-1.5 font-bold outline-none transition-all focus-visible:ring-4 focus-visible:ring-ring/40",
      selected ? "border-ink bg-highlight text-on-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-ink/25 bg-card hover:border-ink/60",
    );
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={value === "todos"} onClick={() => onChange("todos")} className={chip(value === "todos")}>
        <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full border-2 border-ink bg-card text-foreground">
          <UsersRound className="size-4" />
        </span>
        Todos
      </button>
      {kids.map((c) => (
        <button key={c.id} type="button" aria-pressed={value === c.id} onClick={() => onChange(c.id)} className={chip(value === c.id)}>
          <ChildAvatar child={c} size="sm" />
          {c.name}
        </button>
      ))}
    </div>
  );
}
