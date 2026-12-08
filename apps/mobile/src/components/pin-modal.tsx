import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import { useApp } from "@app/store";
import { Button, Txt } from "@/components/ui";
import { useTheme } from "@/lib/theme";

/** Sair do modo criança exige o PIN do responsável (padrão da demo: 1234). */
export function PinModal({ visible, onClose, onSuccess }: { visible: boolean; onClose: () => void; onSuccess: () => void }) {
  const t = useTheme();
  const pin = useApp((s) => s.guardianPin);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const press = (d: string) => {
    const next = (value + d).slice(0, 4);
    setValue(next);
    setError(false);
    if (next.length === 4) {
      if (next === pin) {
        setValue("");
        onSuccess();
      } else {
        setError(true);
        setValue("");
      }
    }
  };

  return (
    <Modal visible={visible} transparent animationType={t.reducedMotion ? "none" : "fade"} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: t.colors.scrim, justifyContent: "center", padding: 24 }}>
        <View style={[{ backgroundColor: t.colors.card, borderRadius: 28, borderWidth: t.borderWidth, borderColor: t.colors.ink, padding: 24, gap: 16, maxWidth: 380, width: "100%", alignSelf: "center" }, t.relief(6)]}>
          <Txt variant="title" align="center" accessibilityRole="header">PIN do responsável</Txt>
          <Txt tone="muted" align="center">{error ? "PIN errado. Tente de novo." : "Para sair do modo criança."}</Txt>
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 12 }} accessibilityLabel={`${value.length} de 4 dígitos`}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ width: 20, height: 20, borderRadius: 10, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: i < value.length ? t.colors.highlight : t.colors.card }} />
            ))}
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) => (
              <Pressable
                key={d}
                accessibilityRole="button"
                accessibilityLabel={d}
                onPress={() => press(d)}
                style={({ pressed }) => [{ width: 72, height: 60, borderRadius: 18, alignItems: "center", justifyContent: "center", borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: pressed ? t.colors.highlight : t.colors.card }, pressed ? null : t.relief(3)]}
              >
                <Txt variant="title" mono tone="default">{d}</Txt>
              </Pressable>
            ))}
          </View>
          <Button label="Cancelar" variant="ghost" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}
