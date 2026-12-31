"use client";

import { AVATAR_LABEL, CHILD_AVATARS, type IconName } from "@app/domain";
import { AppIcon } from "@/components/app/icon";
import { cn } from "@/lib/utils";

/** Avatar da criança (cadastro da conta e tela Família). */
export function AvatarPicker({ value, onChange }: { value: IconName; onChange: (v: IconName) => void }) {
  return (
    <div role="radiogroup" aria-label="Avatar" className="flex flex-wrap gap-1.5">
      {CHILD_AVATARS.map((a) => (
        <button
          key={a}
          type="button"
          role="radio"
          aria-checked={value === a}
          aria-label={AVATAR_LABEL[a]}
          onClick={() => onChange(a)}
          className={cn(
            "flex size-12 items-center justify-center rounded-full border-2 outline-none focus-visible:ring-4 focus-visible:ring-ring/40 [&_svg]:size-6",
            value === a ? "border-ink bg-highlight text-on-highlight shadow-[2px_2px_0_0_var(--ink-shadow)]" : "border-transparent hover:bg-muted",
          )}
        >
          <AppIcon name={a} />
        </button>
      ))}
    </div>
  );
}
