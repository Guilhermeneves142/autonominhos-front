import { Redirect } from "expo-router";
import { ChevronRight, RotateCcw, Sprout } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { useApp } from "@app/store";
import { ChildAvatar } from "@/components/child-avatar";
import { Icon, IconTile } from "@/components/icon";
import { Card, Eyebrow, Screen, Txt, styles } from "@/components/ui";
import { useTheme } from "@/lib/theme";

/** "Quem vai usar?" (who is using it?) — the device is paired by the parents; the child enters without a password (ADR-0005). */
export default function Profiles() {
  const t = useTheme();
  const children = useApp((s) => s.children);
  const activeChildId = useApp((s) => s.activeChildId);
  const setActive = useApp((s) => s.setActiveChild);
  const reset = useApp((s) => s.reset);

  if (activeChildId) return <Redirect href="/child" />;

  return (
    <Screen>
      <View style={[styles.row, { marginTop: 8 }]}>
        <IconTile icon={Sprout} tone="highlight" size="sm" />
        <Txt variant="heading">Autonominhos</Txt>
      </View>
      <View style={{ gap: 6, marginTop: 12 }}>
        <Eyebrow tone="success">Aparelho da família</Eyebrow>
        <Txt variant="display" accessibilityRole="header">
          Quem vai usar <Txt variant="display" tone="onHighlight" style={{ backgroundColor: t.colors.highlight }}> agora? </Txt>
        </Txt>
        <Txt tone="muted">Toque no seu nome.</Txt>
      </View>
      <View style={{ gap: 14 }}>
        {children.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            accessibilityLabel={`Entrar como ${c.name}`}
            onPress={() => setActive(c.id)}
            style={({ pressed }) => [
              styles.row,
              { padding: 14, borderRadius: 24, backgroundColor: pressed ? t.colors.highlightSoft : t.colors.card, borderWidth: t.borderWidth, borderColor: t.colors.ink },
              pressed ? null : t.relief(4),
            ]}
          >
            <ChildAvatar child={c} size={68} />
            <View style={{ flex: 1 }}>
              <Txt variant="title">{c.name}</Txt>
              <Txt tone="muted">{c.grade}</Txt>
            </View>
            <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: t.colors.highlight, alignItems: "center", justifyContent: "center" }}>
              <Icon icon={ChevronRight} size={22} color={t.colors.onHighlight} />
            </View>
          </Pressable>
        ))}
      </View>
      <Card tone="secondary" flat style={{ marginTop: "auto" }}>
        <Txt variant="small" tone="muted">
          Protótipo: os dados ficam só neste aparelho. Responsáveis usam a versão Web para configurar tarefas, recompensas e acessibilidade.
        </Txt>
        <Pressable accessibilityRole="button" onPress={reset} style={[styles.row, { minHeight: 44, gap: 8 }]}>
          <Icon icon={RotateCcw} size={16} />
          <Txt variant="small" weight="bold">Reiniciar dados da demo</Txt>
        </Pressable>
      </Card>
    </Screen>
  );
}
