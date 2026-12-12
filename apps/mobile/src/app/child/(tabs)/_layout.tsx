import { Tabs } from "expo-router";
import { CalendarHeart, Gift, Sprout, type LucideIcon } from "lucide-react-native";
import { View } from "react-native";
import { FONTS, useTheme } from "@/lib/theme";

function useTabIcon() {
  const t = useTheme();
  return (Cmp: LucideIcon) =>
    function TabIcon({ focused }: { focused: boolean }) {
      // Active tab = yellow pill with an outline (same language as the Web), not just color.
      return (
        <View style={{ width: 56, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: focused ? t.borderWidth : 0, borderColor: t.colors.ink, backgroundColor: focused ? t.colors.highlight : "transparent" }}>
          <Cmp size={22} strokeWidth={2.2} color={focused ? t.colors.onHighlight : t.colors.mutedForeground} />
        </View>
      );
    };
}

export default function ChildTabs() {
  const t = useTheme();
  const icon = useTabIcon();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.colors.foreground,
        tabBarInactiveTintColor: t.colors.mutedForeground,
        tabBarStyle: { backgroundColor: t.colors.card, borderTopColor: t.colors.ink, borderTopWidth: t.borderWidth, height: 76, paddingTop: 8 },
        tabBarLabelStyle: { fontSize: 13 * t.fontScale, fontFamily: t.readingFontOverride ? undefined : FONTS.bodyBold, fontWeight: t.readingFontOverride ? "700" : undefined, marginTop: 4 },
        animation: t.reducedMotion ? "none" : "shift",
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Meu dia", tabBarIcon: icon(CalendarHeart) }} />
      <Tabs.Screen name="progresso" options={{ title: "Progresso", tabBarIcon: icon(Sprout) }} />
      <Tabs.Screen name="loja" options={{ title: "Loja", tabBarIcon: icon(Gift) }} />
    </Tabs>
  );
}
