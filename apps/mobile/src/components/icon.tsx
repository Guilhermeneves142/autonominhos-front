// Ícones do domínio (nomes do Lucide) → componentes do lucide-react-native.
// Mesmo mapa da Web (apps/web/src/components/app/icon.tsx).
import {
  Apple, Backpack, Bath, BedDouble, Bike, Bird, BookOpen, Brain, CakeSlice, CalendarDays, Carrot, Cat, ChefHat,
  Clapperboard, Compass, CookingPot, Croissant, Dices, Dog, Fish, Flower2, Footprints, Gamepad2, Guitar, Heart, House,
  Laptop, Leaf, Library, Mic, Moon, Music, NotebookPen, Package, Palette, Panda, PartyPopper, Pencil, Pizza, Puzzle,
  Rabbit, Rocket, Sandwich, Shirt, ShoppingBasket, Snail, Soup, Sparkles, Sprout, Squirrel, Star, Sun, Sunrise,
  Telescope, Tent, ToyBrick, TreeDeciduous, Turtle, Utensils, WashingMachine, Waves,
  type LucideIcon,
} from "lucide-react-native";
import { View, type StyleProp, type ViewStyle } from "react-native";
import type { IconName } from "@app/domain";
import { useTheme, type Palette as ThemePalette } from "@/lib/theme";

export const ICONS: Record<IconName, LucideIcon> = {
  Apple, Backpack, Bath, BedDouble, Bike, Bird, BookOpen, Brain, CakeSlice, CalendarDays, Carrot, Cat, ChefHat,
  Clapperboard, Compass, CookingPot, Croissant, Dices, Dog, Fish, Flower2, Footprints, Gamepad2, Guitar, Heart, House,
  Laptop, Leaf, Library, Mic, Moon, Music, NotebookPen, Package, Palette, Panda, PartyPopper, Pencil, Pizza, Puzzle,
  Rabbit, Rocket, Sandwich, Shirt, ShoppingBasket, Snail, Soup, Sparkles, Sprout, Squirrel, Star, Sun, Sunrise,
  Telescope, Tent, ToyBrick, TreeDeciduous, Turtle, Utensils, WashingMachine, Waves,
};

/** Ícone decorativo: o texto ao lado é que carrega o significado (leitor de tela ignora). */
export function Icon({ icon: Cmp, size = 22, color, strokeWidth = 2.2, fill }: { icon: LucideIcon; size?: number; color?: string; strokeWidth?: number; fill?: string }) {
  const t = useTheme();
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none">
      <Cmp size={size} color={color ?? t.colors.foreground} strokeWidth={strokeWidth} fill={fill ?? "none"} />
    </View>
  );
}

export function AppIcon({ name, ...rest }: { name: IconName; size?: number; color?: string; strokeWidth?: number; fill?: string }) {
  return <Icon icon={ICONS[name] ?? Sparkles} {...rest} />;
}

export type Tone = "yellow" | "green" | "blue" | "orange" | "lilac" | "paper" | "highlight";

export function toneColor(c: ThemePalette, tone: Tone) {
  return { yellow: c.highlightSoft, green: c.leafSoft, blue: c.poolSoft, orange: c.orangeSoft, lilac: c.lilacSoft, paper: c.card, highlight: c.highlight }[tone];
}

const TONES: Tone[] = ["green", "blue", "orange", "yellow", "lilac"];
/** Cor estável por nome (sempre acompanhada de ícone + texto, nunca sozinha). */
export function toneFor(key: string): Tone {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

const TILE = { sm: { box: 40, icon: 20, r: 12, shadow: 0 }, md: { box: 52, icon: 26, r: 16, shadow: 0 }, lg: { box: 68, icon: 34, r: 20, shadow: 3 }, xl: { box: 112, icon: 56, r: 30, shadow: 4 } };

/** Ícone dentro de um "azulejo" com contorno em tinta — a peça visual básica do app. */
export function IconTile({ name, icon, tone, size = "md", round = false, style }: { name?: IconName; icon?: LucideIcon; tone?: Tone; size?: keyof typeof TILE; round?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const d = TILE[size];
  const bg = toneColor(t.colors, tone ?? toneFor(name ?? "x"));
  const fg = tone === "highlight" ? t.colors.onHighlight : t.dark ? t.colors.foreground : t.colors.ink;
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        { width: d.box, height: d.box, borderRadius: round ? d.box / 2 : d.r, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: bg, alignItems: "center", justifyContent: "center" },
        d.shadow ? t.relief(d.shadow) : null,
        style,
      ]}
    >
      {icon ? <Icon icon={icon} size={d.icon} color={fg} /> : <AppIcon name={name ?? "Sparkles"} size={d.icon} color={fg} />}
    </View>
  );
}
