// Kit de UI do celular. Mesmos princípios da Web (shadcn): alvos ≥ 48pt, rótulo
// acessível em todo controle, cor nunca sozinha (sempre ícone + texto).
// Linguagem visual: contorno em tinta, sombra "carimbada" e botões em pílula.
import type { LucideIcon } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "@/components/icon";
import { typeScale } from "@app/tokens";
import { FONTS, useTheme } from "@/lib/theme";

const SIZES = typeScale;
const DISPLAY = ["hero", "display", "title", "heading"];

export type TxtTone = "default" | "muted" | "primary" | "onPrimary" | "success" | "accent" | "onHighlight";

export function Txt({
  variant = "body",
  weight,
  tone = "default",
  align,
  mono,
  style,
  ...rest
}: TextProps & {
  variant?: keyof typeof SIZES;
  weight?: "regular" | "bold" | "black";
  tone?: TxtTone;
  align?: TextStyle["textAlign"];
  /** Rótulos técnicos/contadores em JetBrains Mono. */
  mono?: boolean;
}) {
  const t = useTheme();
  const size = SIZES[variant] * (variant === "hero" ? 1 : t.fontScale);
  const color = {
    default: t.colors.foreground,
    muted: t.colors.mutedForeground,
    primary: t.colors.primary,
    onPrimary: t.colors.primaryForeground,
    success: t.colors.success,
    accent: t.colors.accentForeground,
    onHighlight: t.colors.onHighlight,
  }[tone];
  const w = weight ?? (DISPLAY.includes(variant) ? "black" : "regular");
  // Fonte escolhida pela família (Atkinson, Lexend…) vence a da marca: usa a do sistema.
  const family = t.readingFontOverride ? undefined : mono ? FONTS.mono : w === "black" ? FONTS.display : w === "bold" ? FONTS.bodyBold : FONTS.body;
  const fontWeight = family ? undefined : w === "black" ? "800" : w === "bold" ? "700" : "400";
  return (
    <Text
      maxFontSizeMultiplier={2}
      style={[
        {
          fontSize: size,
          lineHeight: variant === "hero" ? size * 1.1 : size * (DISPLAY.includes(variant) ? Math.max(1.15, t.lineHeight - 0.1) : t.lineHeight),
          letterSpacing: mono ? 0.5 + t.letterSpacing : DISPLAY.includes(variant) ? -0.4 + t.letterSpacing : t.letterSpacing,
          color,
          fontFamily: family,
          fontWeight,
          textAlign: align,
        },
        style,
      ]}
      {...rest}
    />
  );
}

/** Rótulo curto em mono, caixa alta (o "eyebrow" do cutia). */
export function Eyebrow({ children, tone = "muted", style }: { children: React.ReactNode; tone?: TxtTone; style?: StyleProp<TextStyle> }) {
  return (
    <Txt variant="caption" mono tone={tone} style={[{ textTransform: "uppercase", letterSpacing: 1.4 }, style]}>
      {children}
    </Txt>
  );
}

/** Pílula com contorno (selo "AGORA", contadores etc.). */
export function Pill({ children, bg, style, accessibilityLabel }: { children: React.ReactNode; bg?: string; style?: StyleProp<ViewStyle>; accessibilityLabel?: string }) {
  const t = useTheme();
  return (
    <View accessible={!!accessibilityLabel} accessibilityLabel={accessibilityLabel} style={[{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", borderWidth: t.borderWidth, borderColor: t.colors.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3, backgroundColor: bg ?? t.colors.highlight }, style]}>
      {children}
    </View>
  );
}

export function Screen({ children, scroll = true, style }: { children: React.ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const inner = <View style={[styles.content, style]}>{children}</View>;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: t.colors.background }}>
      {scroll ? <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export type CardTone = "card" | "secondary" | "accent" | "success" | "highlight" | "orange" | "lilac";

export function Card({ children, style, tone = "card", flat, dashed, ...rest }: ViewProps & { tone?: CardTone; flat?: boolean; dashed?: boolean }) {
  const t = useTheme();
  const bg = {
    card: t.colors.card,
    secondary: t.colors.poolSoft,
    accent: t.colors.highlightSoft,
    success: t.colors.leafSoft,
    highlight: t.colors.highlight,
    orange: t.colors.orangeSoft,
    lilac: t.colors.lilacSoft,
  }[tone];
  return (
    <View
      accessible={!!rest.accessibilityLabel}
      style={[styles.card, { backgroundColor: bg, borderColor: t.colors.ink, borderWidth: t.borderWidth, borderStyle: dashed ? "dashed" : "solid" }, flat || dashed ? null : t.relief(4), style]}
      {...rest}
    >
      {children}
    </View>
  );
}

export function Button({
  label,
  icon,
  iconFill,
  variant = "primary",
  size = "md",
  style,
  disabled,
  ...rest
}: Omit<PressableProps, "style" | "children"> & {
  label: string;
  icon?: LucideIcon;
  /** Preenche o ícone (▶ sólido, estrela cheia). */
  iconFill?: boolean;
  variant?: "primary" | "dark" | "outline" | "soft" | "ghost";
  size?: "md" | "lg" | "xl";
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const bg = { primary: t.colors.highlight, dark: t.colors.ink, outline: t.colors.card, soft: t.colors.leafSoft, ghost: "transparent" }[variant];
  const fg = variant === "primary" ? t.colors.onHighlight : variant === "dark" ? (t.dark ? t.colors.background : t.colors.primaryForeground) : t.colors.foreground;
  const height = { md: 52, lg: 62, xl: 72 }[size];
  const shadow = { md: 3, lg: 3, xl: 4 }[size];
  const ghost = variant === "ghost";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: height,
          backgroundColor: bg,
          borderColor: ghost ? "transparent" : t.colors.ink,
          borderWidth: ghost ? 0 : t.borderWidth,
          opacity: disabled ? 0.45 : 1,
        },
        // Ao apertar, o botão "afunda" na própria sombra.
        ghost ? null : pressed && !disabled ? { transform: t.reducedMotion ? [] : [{ translateX: shadow - 1 }, { translateY: shadow - 1 }], boxShadow: `1px 1px 0px 0px ${t.colors.inkShadow}` } : t.relief(shadow),
        style,
      ]}
      {...rest}
    >
      {icon ? <Icon icon={icon} size={size === "md" ? 20 : 24} color={fg} fill={iconFill ? fg : undefined} /> : null}
      <Text
        maxFontSizeMultiplier={2}
        style={{
          fontSize: (size === "md" ? 17 : 20) * t.fontScale,
          color: fg,
          fontFamily: t.readingFontOverride ? undefined : FONTS.display,
          fontWeight: t.readingFontOverride ? "800" : undefined,
          letterSpacing: -0.2 + t.letterSpacing,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Bar({ value, color, height = 14 }: { value: number; color?: string; height?: number }) {
  const t = useTheme();
  return (
    <View style={{ height, borderRadius: height, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: t.colors.card, overflow: "hidden" }} importantForAccessibility="no-hide-descendants">
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: "100%", backgroundColor: color ?? t.colors.leaf }} />
    </View>
  );
}

/** Botão quadrado só de ícone (setas de ordem, cadeado, fechar). Sempre com rótulo acessível. */
export function IconButton({ icon, label, onPress, size = 44, bg, style }: { icon: LucideIcon; label: string; onPress: () => void; size?: number; bg?: string; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center", borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: bg ?? t.colors.card },
        pressed ? null : t.relief(2),
        style,
      ]}
    >
      <Icon icon={icon} size={Math.round(size * 0.45)} />
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  content: { flex: 1, padding: 20, gap: 16, width: "100%", maxWidth: 720, alignSelf: "center" },
  card: { borderRadius: 24, padding: 16, gap: 8 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 999, paddingHorizontal: 22 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
});
