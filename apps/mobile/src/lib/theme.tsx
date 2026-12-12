// The phone's "theme engine" (ADR-0008): the same A01–A05 preferences as the Web,
// translated into colors, font scale, spacing and motion for React Native.
import { createContext, useContext, useMemo } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { DEFAULT_PREFERENCES, FONT_SCALE, type Preferences } from "@app/domain";
import { useApp } from "@app/store";
import { border, fonts, paletteFor, relief as reliefScale, type ColorTokens } from "@app/tokens";

// Colors, fonts and sizes come from @app/tokens — the same source as the Web CSS
// (docs/07-design-system.md). Here we only translate them to React Native.
export type Palette = ColorTokens;

/** Families loaded in _layout (expo-google-fonts). */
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
  /** Multiplies the base size; the system still applies the device scale on top. */
  fontScale: number;
  lineHeight: number;
  letterSpacing: number;
  borderWidth: number;
  /** "Stamped" shadow (offset, no blur) — the visual signature. */
  relief: (offset?: number) => { boxShadow: string };
  /** Reading font chosen by the family; null = use the brand fonts. */
  readingFontOverride: boolean;
  simple: boolean;
  reducedMotion: boolean;
}

export function themeFor(prefs: Preferences): Theme {
  const dark = prefs.theme === "dark";
  const colors = paletteFor({ dark, highContrast: prefs.contrast === "high" });
  return {
    colors,
    dark,
    prefs,
    fontScale: FONT_SCALE[prefs.fontLevel],
    lineHeight: prefs.extraSpacing ? 1.6 : 1.3,
    letterSpacing: prefs.extraSpacing ? 0.6 : 0,
    borderWidth: prefs.contrast === "high" ? border.highContrast : border.default,
    relief: (offset = reliefScale.md) => ({ boxShadow: `${offset}px ${offset}px 0px 0px ${colors.inkShadow}` }),
    readingFontOverride: prefs.readingFont !== "standard",
    simple: prefs.complexity === "simple",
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

/** Notifies the screen reader (VoiceOver/TalkBack) without moving focus. */
export function announce(message: string) {
  if (Platform.OS !== "web") AccessibilityInfo.announceForAccessibility(message);
}
