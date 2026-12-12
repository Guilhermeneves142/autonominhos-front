import { Lock, Star } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { useApp, useBalance } from "@app/store";
import { ChildAvatar } from "@/components/child-avatar";
import { Icon } from "@/components/icon";
import { PinModal } from "@/components/pin-modal";
import { IconButton, Txt, styles } from "@/components/ui";
import { useTheme } from "@/lib/theme";

export function ChildHeader() {
  const t = useTheme();
  const childId = useApp((s) => s.activeChildId)!;
  const child = useApp((s) => s.children.find((c) => c.id === childId));
  const setActive = useApp((s) => s.setActiveChild);
  const points = useBalance(childId);
  const [pinOpen, setPinOpen] = useState(false);
  if (!child) return null;

  return (
    <View style={[styles.row, { justifyContent: "space-between" }]}>
      <View style={styles.row}>
        <ChildAvatar child={child} />
        <Txt variant="heading">{child.name}</Txt>
      </View>
      <View style={styles.row}>
        <View
          accessible
          accessibilityLabel={`${points} pontos`}
          style={[styles.row, { gap: 6, backgroundColor: t.colors.highlight, borderRadius: 999, borderWidth: t.borderWidth, borderColor: t.colors.ink, paddingHorizontal: 14, minHeight: 44 }, t.relief(2)]}
        >
          <Icon icon={Star} size={18} color={t.colors.onHighlight} fill={t.colors.onHighlight} />
          <Txt mono weight="black" tone="onHighlight">{points}</Txt>
        </View>
        <IconButton icon={Lock} label="Sair do modo criança (pede o PIN do responsável)" onPress={() => setPinOpen(true)} size={46} />
      </View>
      <PinModal
        visible={pinOpen}
        onClose={() => setPinOpen(false)}
        onSuccess={() => {
          setPinOpen(false);
          // O layout da criança redireciona para "Quem vai usar?" quando não há criança ativa.
          setActive(null);
        }}
      />
    </View>
  );
}
