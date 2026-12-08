// "Motor de tema" do celular (ADR-0008): as mesmas preferências A01–A05 da Web,
// traduzidas em cores, escala de fonte, espaçamento e movimento para o React Native.
import { createContext, useContext, useMemo } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { DEFAULT_PREFERENCES, FONT_SCALE, type Preferences } from "@app/domain";
import { useApp } from "@app/store";
import { border, fonts, paletteFor, relief as reliefScale, type ColorTokens } from "@app/tokens";

// Cores, fontes e medidas vêm de @app/tokens — a mesma fonte do CSS da Web
// (docs/07-design-system.md). Aqui só se traduz para o React Native.
export type Palette = ColorTokens;

/** Famílias carregadas no _layout (expo-google-fonts). */
export const FONTS = {
  display: fonts.display.expo,
  body: fonts.body.expo,
  bodyBold: fonts.bodyBold.expo,
  mono: fonts.mono.expo,
} as const;

export interface Theme {
  colors: Palette;
  dark: boolean;
  prefs: Preferences;
  /** Multiplica o tamanho base; o sistema ainda aplica a escala do aparelho por cima. */
  fontScale: number;
  lineHeight: number;
  letterSpacing: number;
  borderWidth: number;
  /** Sombra "carimbada" (deslocada, sem desfoque) — a assinatura visual. */
  relief: (offset?: number) => { boxShadow: string };
  /** Fonte de leitura escolhida pela família; null = usar as fontes da marca. */
  readingFontOverride: boolean;
  simple: boolean;
  reducedMotion: boolean;
}

export function themeFor(prefs: Preferences): Theme {
  const dark = prefs.theme === "escuro";
  const colors = paletteFor({ dark, highContrast: prefs.contrast === "alto" });
  return {
    colors,
    dark,
    prefs,
    fontScale: FONT_SCALE[prefs.fontLevel],
    lineHeight: prefs.extraSpacing ? 1.6 : 1.3,
    letterSpacing: prefs.extraSpacing ? 0.6 : 0,
    borderWidth: prefs.contrast === "alto" ? border.highContrast : border.default,
    relief: (offset = reliefScale.md) => ({ boxShadow: `${offset}px ${offset}px 0px 0px ${colors.inkShadow}` }),
    readingFontOverride: prefs.readingFont !== "padrao",
    simple: prefs.complexity === "simples",
    reducedMotion: prefs.reducedMotion,
  };
}

const ThemeContext = createContext<Theme>(themeFor(DEFAULT_PREFERENCES));

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const activeChildId = useApp((s) => s.activeChildId);
  const stored = useApp((s) => (activeChildId ? s.preferences[activeChildId] : undefined));
  const theme = useMemo(() => themeFor(stored ?? DEFAULT_PREFERENCES), [stored]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

/** Avisa o leitor de tela (VoiceOver/TalkBack) sem mudar o foco. */
export function announce(message: string) {
  if (Platform.OS !== "web") AccessibilityInfo.announceForAccessibility(message);
}
