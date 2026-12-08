import { Modal, View } from "react-native";
import { Txt } from "@/components/ui";
import { useTheme } from "@/lib/theme";

/** Diálogo simples e acessível (Modal nativo; Voltar do Android fecha). */
export function Sheet({ visible, onClose, title, description, children }: { visible: boolean; onClose: () => void; title: string; description?: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <Modal visible={visible} transparent animationType={t.reducedMotion ? "none" : "slide"} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: t.colors.scrim, justifyContent: "flex-end" }}>
        <View accessibilityViewIsModal style={{ backgroundColor: t.colors.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: t.borderWidth, borderBottomWidth: 0, borderColor: t.colors.ink, padding: 24, paddingBottom: 36, gap: 14, width: "100%", maxWidth: 720, alignSelf: "center" }}>
          <Txt variant="title" accessibilityRole="header">{title}</Txt>
          {description ? <Txt tone="muted">{description}</Txt> : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}
