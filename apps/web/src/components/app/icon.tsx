"use client";

// Ícones do domínio (nomes do Lucide) → componentes do lucide-react.
// O app mobile tem o mesmo mapa com lucide-react-native.
import {
  Apple, Backpack, Bath, BedDouble, Bike, Bird, BookOpen, Brain, CakeSlice, CalendarDays, Carrot, Cat, ChefHat,
  Clapperboard, Compass, CookingPot, Croissant, Dices, Dog, Fish, Flower2, Footprints, Gamepad2, Guitar, Heart, House,
  Laptop, Leaf, Library, Mic, Moon, Music, NotebookPen, Package, Palette, Panda, PartyPopper, Pencil, Pizza, Puzzle,
  Rabbit, Rocket, Sandwich, Shirt, ShoppingBasket, Snail, Soup, Sparkles, Sprout, Squirrel, Star, Sun, Sunrise,
  Telescope, Tent, ToyBrick, TreeDeciduous, Turtle, Utensils, WashingMachine, Waves,
  type LucideIcon, type LucideProps,
} from "lucide-react";
import type { IconName } from "@app/domain";
import { cn } from "@/lib/utils";

export const ICONS: Record<IconName, LucideIcon> = {
  Apple, Backpack, Bath, BedDouble, Bike, Bird, BookOpen, Brain, CakeSlice, CalendarDays, Carrot, Cat, ChefHat,
  Clapperboard, Compass, CookingPot, Croissant, Dices, Dog, Fish, Flower2, Footprints, Gamepad2, Guitar, Heart, House,
  Laptop, Leaf, Library, Mic, Moon, Music, NotebookPen, Package, Palette, Panda, PartyPopper, Pencil, Pizza, Puzzle,
  Rabbit, Rocket, Sandwich, Shirt, ShoppingBasket, Snail, Soup, Sparkles, Sprout, Squirrel, Star, Sun, Sunrise,
  Telescope, Tent, ToyBrick, TreeDeciduous, Turtle, Utensils, WashingMachine, Waves,
};

export function AppIcon({ name, ...props }: LucideProps & { name: IconName }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon aria-hidden strokeWidth={2.2} {...props} />;
}

export type Tone = "yellow" | "green" | "blue" | "orange" | "lilac" | "paper";

export const TONE_BG: Record<Tone, string> = {
  yellow: "bg-highlight-soft",
  green: "bg-leaf-soft",
  blue: "bg-pool-soft",
  orange: "bg-orange-soft",
  lilac: "bg-lilac-soft",
  paper: "bg-card",
};

const TONES: Tone[] = ["green", "blue", "orange", "yellow", "lilac"];
/** Cor estável por nome (sempre acompanhada de ícone + texto, nunca sozinha). */
export function toneFor(key: string): Tone {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

/** Ícone dentro de um "azulejo" com contorno em tinta — a peça visual básica do app. */
export function IconTile({
  name,
  tone,
  size = "md",
  className,
}: {
  name: IconName;
  tone?: Tone;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const t = tone ?? toneFor(name);
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center border-2 border-ink text-ink",
        TONE_BG[t],
        size === "sm" && "size-9 rounded-xl [&_svg]:size-4.5",
        size === "md" && "size-12 rounded-2xl [&_svg]:size-6",
        size === "lg" && "size-16 rounded-2xl shadow-[3px_3px_0_0_var(--ink-shadow)] [&_svg]:size-8",
        size === "xl" && "size-28 rounded-3xl shadow-[4px_4px_0_0_var(--ink-shadow)] [&_svg]:size-14",
        className,
      )}
    >
      <AppIcon name={name} />
    </span>
  );
}
