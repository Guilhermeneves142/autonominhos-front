import { View } from "react-native";
import type { Child } from "@app/domain";
import { AppIcon } from "@/components/icon";
import { useTheme } from "@/lib/theme";

/** Avatar da criança: bicho (ícone Lucide) num círculo com a cor dela e contorno em tinta. */
export function ChildAvatar({ child, size = 52 }: { child: Pick<Child, "avatar" | "color">; size?: number }) {
  const t = useTheme();
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: child.color + "4D", alignItems: "center", justifyContent: "center" }}
    >
      <AppIcon name={child.avatar} size={Math.round(size * 0.5)} />
    </View>
  );
}
