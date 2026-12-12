import { AlarmClock, Pause, Play, Plus, RotateCcw } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Icon } from "@/components/icon";
import { Button, IconButton, Txt, styles } from "@/components/ui";
import { useTheme } from "@/lib/theme";

/**
 * Visual timer (C02): the ring shrinks as time passes. It never ends the
 * task by itself — time is a reference, not a punishment (ADR-0010).
 * `controls={false}` shows only the expected time (before starting).
 */
export function VisualTimer({ minutes, autoStart = false, big = false, controls = true }: { minutes: number; autoStart?: boolean; big?: boolean; controls?: boolean }) {
  const t = useTheme();
  const [total, setTotal] = useState(minutes * 60);
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(autoStart);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const ratio = total ? left / total : 0;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const size = big ? 220 : 170;
  const stroke = size * 0.09;
  const r = size / 2 - stroke / 2 - 6;
  const circ = 2 * Math.PI * r;
  const color = ratio > 0.2 ? t.colors.leaf : t.colors.orange;

  return (
    <View style={{ alignItems: "center", gap: 14 }}>
      <View
        accessible
        accessibilityRole="timer"
        accessibilityLabel={left === 0 ? "O tempo combinado acabou. Pode terminar com calma." : `Faltam ${Math.ceil(left / 60)} minutos`}
        style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: t.colors.card, alignItems: "center", justifyContent: "center" }, t.relief(4)]}
      >
        <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.colors.muted} strokeWidth={stroke} fill="none" />
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeDasharray={`${circ}`} strokeDashoffset={circ * (1 - ratio)} strokeLinecap="round" />
        </Svg>
        {left === 0 ? (
          <Icon icon={AlarmClock} size={size * 0.3} color={t.colors.orange} />
        ) : (
          <Txt mono style={{ fontSize: size * 0.17, lineHeight: size * 0.2 }}>{mm}:{ss}</Txt>
        )}
        <Txt variant="small" tone="muted">{!controls ? "previsto" : left === 0 ? "acabou" : running ? "faltam" : "pausado"}</Txt>
      </View>
      {left === 0 ? <Txt tone="muted" align="center">O tempo combinado acabou — termine com calma.</Txt> : null}
      {controls ? (
        <View style={styles.row}>
          <Button
            label={running ? "Pausar" : left === total ? "Iniciar" : "Continuar"}
            icon={running ? Pause : Play}
            variant={running ? "outline" : "primary"}
            onPress={() => setRunning(!running)}
          />
          <Button
            label="2 min"
            icon={Plus}
            variant="outline"
            accessibilityLabel="Mais 2 minutos"
            onPress={() => {
              setTotal((x) => x + 120);
              setLeft((x) => x + 120);
            }}
          />
          <IconButton
            icon={RotateCcw}
            label="Recomeçar timer"
            size={48}
            onPress={() => {
              setTotal(minutes * 60);
              setLeft(minutes * 60);
              setRunning(false);
            }}
          />
        </View>
      ) : null}
    </View>
  );
}
