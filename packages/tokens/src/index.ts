/**
 * @app/tokens — single source of the "Caderno" Design System (docs/07-design-system.md).
 *
 * Web: `pnpm --filter @app/tokens build:css` generates apps/web/src/app/tokens.css
 *      (CSS variables consumed by Tailwind/shadcn). A test fails if the generated
 *      CSS gets out of date.
 * Mobile: apps/mobile/src/lib/theme.tsx imports these objects directly.
 *
 * Single file with no relative imports on purpose: the generator runs on Node
 * (type stripping) and the apps import the same file through their bundlers.
 */

// ---------------------------------------------------------------- colors
/** Base colors (the "ink" and the "paper"). Do not use directly in the UI: use the semantic tokens. */
export const brand = {
  ink: "#0c2b21",
  paper: "#f6f8f1",
  white: "#ffffff",
  highlight: "#ffe14a",
  leaf: "#1e9e5a",
  pool: "#2b9bb8",
  orange: "#ff7a2f",
} as const;

/** Semantic tokens. Names become CSS variables in kebab-case (`mutedForeground` → `--muted-foreground`). */
export interface ColorTokens {
  /** Outline and main text: the notebook's "ink". */
  ink: string;
  /** Color of the stamped shadow (black in dark; yellow in dark high contrast). */
  inkShadow: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  /** "Dark" action (dark button, active icon). The main action is `highlight`. */
  primary: string;
  primaryForeground: string;
  /** Highlighter: main CTA, active item, title emphasis. */
  highlight: string;
  /** Text over `highlight` — stays dark in ALL themes. */
  onHighlight: string;
  highlightSoft: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  /** Subtle dividers. Component outlines use `ink`. */
  border: string;
  input: string;
  ring: string;
  leaf: string;
  leafSoft: string;
  pool: string;
  poolSoft: string;
  orange: string;
  orangeSoft: string;
  lilacSoft: string;
  /** Lines of the grid paper in the background. */
  grid: string;
  /** Veil behind dialogs and sheets (no blur). */
  scrim: string;
  success: string;
  successForeground: string;
  warning: string;
  /** Backgrounds of the periods of the day (morning, afternoon, evening). */
  sun: string;
  sky: string;
  night: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  sidebar: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarAccentForeground: string;
  sidebarBorder: string;
  sidebarRing: string;
}

export const light: ColorTokens = {
  ink: brand.ink,
  inkShadow: brand.ink,
  background: brand.paper,
  foreground: brand.ink,
  card: brand.white,
  cardForeground: brand.ink,
  popover: brand.white,
  popoverForeground: brand.ink,
  primary: brand.ink,
  primaryForeground: brand.paper,
  highlight: brand.highlight,
  onHighlight: brand.ink,
  highlightSoft: "#fff3b8",
  secondary: "#d7efe0",
  secondaryForeground: brand.ink,
  muted: "#eceff0",
  mutedForeground: "#4f6259",
  accent: "#fff3b8",
  accentForeground: brand.ink,
  destructive: "#c2410c",
  border: "rgba(12, 43, 33, 0.16)",
  input: brand.ink,
  ring: brand.pool,
  leaf: brand.leaf,
  leafSoft: "#d7efe0",
  pool: brand.pool,
  poolSoft: "#d5edf3",
  orange: brand.orange,
  orangeSoft: "#ffe3cf",
  lilacSoft: "#e6e0f8",
  grid: "rgba(12, 43, 33, 0.05)",
  scrim: "rgba(12, 43, 33, 0.45)",
  success: brand.leaf,
  successForeground: brand.white,
  warning: "#c2570c",
  sun: "#fff3b8",
  sky: "#d5edf3",
  night: "#e6e0f8",
  chart1: brand.leaf,
  chart2: brand.pool,
  chart3: brand.orange,
  chart4: brand.highlight,
  chart5: brand.ink,
  sidebar: brand.white,
  sidebarForeground: brand.ink,
  sidebarPrimary: brand.ink,
  sidebarPrimaryForeground: brand.paper,
  sidebarAccent: "#fff3b8",
  sidebarAccentForeground: brand.ink,
  sidebarBorder: brand.ink,
  sidebarRing: brand.pool,
};

export const dark: ColorTokens = {
  ink: "#dfeadf",
  inkShadow: "#000000",
  background: "#0b1a15",
  foreground: "#eef4ea",
  card: "#12261f",
  cardForeground: "#eef4ea",
  popover: "#12261f",
  popoverForeground: "#eef4ea",
  primary: "#eef4ea",
  primaryForeground: "#0b1a15",
  highlight: brand.highlight,
  onHighlight: brand.ink,
  highlightSoft: "#3a3412",
  secondary: "#173a2a",
  secondaryForeground: "#eef4ea",
  muted: "#1a2e27",
  mutedForeground: "#a9bcb2",
  accent: "#3a3412",
  accentForeground: "#fff3b8",
  destructive: "#ff9a6b",
  border: "rgba(223, 234, 223, 0.18)",
  input: "#dfeadf",
  ring: "#6cc9e0",
  leaf: "#5fd394",
  leafSoft: "#173a2a",
  pool: "#6cc9e0",
  poolSoft: "#12333d",
  orange: "#ff9a6b",
  orangeSoft: "#3d2416",
  lilacSoft: "#2a2442",
  grid: "rgba(223, 234, 223, 0.04)",
  scrim: "rgba(0, 0, 0, 0.65)",
  success: "#5fd394",
  successForeground: "#0b1a15",
  warning: "#ffb36b",
  sun: "#3a3412",
  sky: "#12333d",
  night: "#2a2442",
  chart1: "#5fd394",
  chart2: "#6cc9e0",
  chart3: "#ff9a6b",
  chart4: brand.highlight,
  chart5: "#eef4ea",
  sidebar: "#12261f",
  sidebarForeground: "#eef4ea",
  sidebarPrimary: "#eef4ea",
  sidebarPrimaryForeground: "#0b1a15",
  sidebarAccent: "#3a3412",
  sidebarAccentForeground: "#fff3b8",
  sidebarBorder: "#dfeadf",
  sidebarRing: "#6cc9e0",
};

/** A02 — light high contrast (goal 7:1, WCAG AAA). Overrides the light theme. */
export const contrastLight: Partial<ColorTokens> = {
  ink: "#000000",
  inkShadow: "#000000",
  grid: "transparent",
  background: "#ffffff",
  foreground: "#000000",
  card: "#ffffff",
  cardForeground: "#000000",
  popover: "#ffffff",
  popoverForeground: "#000000",
  primary: "#000000",
  primaryForeground: "#ffffff",
  onHighlight: "#000000",
  secondary: "#e8e8ff",
  secondaryForeground: "#000000",
  muted: "#f2f2f2",
  mutedForeground: "#1f1f1f",
  accent: "#fff1b8",
  accentForeground: "#000000",
  border: "#000000",
  input: "#000000",
  ring: "#000000",
  success: "#0b5d2a",
  warning: "#7a4100",
  destructive: "#a10000",
};

/** A02 — dark high contrast. Overrides the dark theme. */
export const contrastDark: Partial<ColorTokens> = {
  ink: "#ffffff",
  inkShadow: "#ffe14d",
  grid: "transparent",
  background: "#000000",
  foreground: "#ffffff",
  card: "#000000",
  cardForeground: "#ffffff",
  popover: "#000000",
  popoverForeground: "#ffffff",
  primary: "#ffe14d",
  primaryForeground: "#000000",
  onHighlight: "#000000",
  secondary: "#1a1a1a",
  secondaryForeground: "#ffffff",
  muted: "#121212",
  mutedForeground: "#f0f0f0",
  accent: "#333300",
  accentForeground: "#ffffff",
  border: "#ffffff",
  input: "#ffffff",
  ring: "#ffe14d",
  success: "#7dffa8",
  successForeground: "#000000",
  warning: "#ffcc66",
  destructive: "#ff8080",
};

/** Final palette for a combination of preferences (used by the phone). */
export function paletteFor({ dark: isDark, highContrast }: { dark: boolean; highContrast: boolean }): ColorTokens {
  const base = isDark ? dark : light;
  return highContrast ? { ...base, ...(isDark ? contrastDark : contrastLight) } : base;
}

/**
 * Colors the family picks for each child. They only appear in the avatar background,
 * mixed at 30% over the card — never as text (contrast is not guaranteed).
 */
export const childColors = ["#ffc93c", "#1e9e5a", "#8b7be0", "#ff7a2f", "#2b9bb8", "#e5679a"] as const;

// ---------------------------------------------------------------- typography
export const fonts = {
  /** Titles. Weight 800. */
  display: { family: "Bricolage Grotesque", expo: "BricolageGrotesque_800ExtraBold", weight: 800 },
  /** Body text and form button labels. */
  body: { family: "Instrument Sans", expo: "InstrumentSans_400Regular", weight: 400 },
  bodyBold: { family: "Instrument Sans", expo: "InstrumentSans_700Bold", weight: 700 },
  /** Eyebrows, counters, times, points. */
  mono: { family: "JetBrains Mono", expo: "JetBrainsMono_700Bold", weight: 700 },
} as const;

/** Type scale in px (on the phone, multiplied by the A01 font level). */
export const typeScale = { hero: 72, display: 30, title: 24, heading: 20, body: 17, small: 14, caption: 12 } as const;

// ---------------------------------------------------------------- shape
/** Radii in px. `pill` for buttons, chips and fields. */
export const radius = { sm: 10, md: 13, lg: 16, xl: 22, "2xl": 29, "3xl": 35, pill: 999 } as const;

/** Thickness of the ink outline. High contrast thickens it. */
export const border = { default: 2, highContrast: 3 } as const;

/** "Stamped" shadow: offset in px, no blur, in the `inkShadow` color. */
export const relief = { sm: 2, md: 3, lg: 4, xl: 6 } as const;

/** Spacing in multiples of 4px. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 } as const;

/** Minimum touch targets (pt/px). Child: 48. Supporting icon: 44. */
export const touch = { child: 48, min: 44 } as const;

export const motion = {
  fast: 150,
  base: 240,
  celebrate: 480,
  /** With "reduce motion" on, every animation falls back to this. */
  reduced: 0,
} as const;

// ---------------------------------------------------------------- CSS (Web)
const kebab = (k: string) => k.replace(/([a-z])([A-Z0-9])/g, "$1-$2").toLowerCase();

function block(selector: string, tokens: Partial<ColorTokens>, extra: string[] = []) {
  const lines = Object.entries(tokens).map(([k, v]) => `  --${kebab(k)}: ${v};`);
  return `${selector} {\n${[...lines, ...extra].join("\n")}\n}`;
}

/** Contents of apps/web/src/app/tokens.css. */
export function toCss(): string {
  return [
    "/* GERADO por packages/tokens (pnpm --filter @app/tokens build:css). Não edite à mão. */",
    block(":root", light, [`  --radius: ${radius.lg / 16}rem;`]),
    block(".dark", dark),
    "/* Escopo claro explícito (pré-visualização dentro de página escura) */",
    block(".light", light, ["  color: var(--foreground);"]),
    "/* A02: alto contraste (alvo 7:1) */",
    block('[data-contrast="alto"]', contrastLight),
    block('[data-contrast="alto"].dark', contrastDark),
    "",
  ].join("\n\n");
}
