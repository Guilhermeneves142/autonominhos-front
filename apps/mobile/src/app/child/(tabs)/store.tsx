import { useMemo, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Check, Gift, Lightbulb, Star } from "lucide-react-native";
import { IDEA_ICON_CHOICES, type Experience, type IconName } from "@app/domain";
import { useApp, useBalance } from "@app/store";
import { ChildHeader } from "@/components/child-header";
import { Sheet } from "@/components/sheet";
import { AppIcon, Icon, IconTile } from "@/components/icon";
import { Bar, Button, Card, Eyebrow, Pill, Screen, Txt, styles } from "@/components/ui";
import { announce, useTheme } from "@/lib/theme";

/** Loja de experiências (não objetos), definida pelos pais; a criança pode sugerir. */
export default function Shop() {
  const t = useTheme();
  const childId = useApp((s) => s.activeChildId)!;
  const experiences = useApp((s) => s.experiences);
  const redemptions = useApp((s) => s.redemptions);
  const redeem = useApp((s) => s.redeem);
  const suggest = useApp((s) => s.suggestExperience);
  const points = useBalance(childId);
  const [confirm, setConfirm] = useState<Experience | null>(null);
  const [idea, setIdea] = useState<null | { title: string; icon: IconName }>(null);

  const active = useMemo(() => experiences.filter((e) => e.status === "active").sort((a, b) => a.cost - b.cost), [experiences]);
  const mine = useMemo(() => redemptions.filter((r) => r.childId === childId), [redemptions, childId]);

  return (
    <Screen>
      <ChildHeader />
      <View style={{ gap: 6 }}>
        <Eyebrow tone="success">Tempo junto, não objetos</Eyebrow>
        <Txt variant="display" accessibilityRole="header">
          Loja de <Txt variant="display" tone="onHighlight" style={{ backgroundColor: t.colors.highlight }}> experiências </Txt>
        </Txt>
        <Txt tone="muted">Troque seus pontos por momentos com a família.</Txt>
      </View>

      {active.map((e) => {
        const can = points >= e.cost;
        return (
          <Card key={e.id} style={{ gap: 10 }}>
            <View style={styles.row}>
              <IconTile name={e.icon} size="lg" />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="heading">{e.title}</Txt>
                {e.description && !t.simple ? <Txt variant="small" tone="muted">{e.description}</Txt> : null}
              </View>
            </View>
            <View style={[styles.row, { gap: 10 }]}>
              <Pill accessibilityLabel={`${e.cost} pontos`}>
                <Icon icon={Star} size={14} color={t.colors.onHighlight} fill={t.colors.onHighlight} />
                <Txt variant="small" mono tone="onHighlight">{e.cost}</Txt>
              </Pill>
              <View style={{ flex: 1 }}>
                <Bar value={points / e.cost} color={can ? t.colors.leaf : t.colors.highlight} />
              </View>
            </View>
            {can ? (
              <Button label="Quero essa!" icon={Gift} onPress={() => setConfirm(e)} />
            ) : (
              <Txt variant="small" tone="muted">Faltam {e.cost - points} pontos — você chega lá!</Txt>
            )}
          </Card>
        );
      })}

      <Button label="Sugerir uma ideia" icon={Lightbulb} variant="outline" size="lg" onPress={() => setIdea({ title: "", icon: IDEA_ICON_CHOICES[0] })} />

      {mine.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Txt variant="heading" accessibilityRole="header">Minhas trocas</Txt>
          {mine.map((r) => {
            const e = experiences.find((x) => x.id === r.experienceId);
            return (
              <Card key={r.id} tone={r.status === "fulfilled" ? "success" : "accent"} flat style={styles.row}>
                {e ? <IconTile name={e.icon} tone="paper" size="sm" /> : <IconTile icon={Gift} tone="paper" size="sm" />}
                <Txt weight="bold" style={{ flex: 1 }}>{e?.title}</Txt>
                {r.status === "fulfilled" ? (
                  <View style={[styles.row, { gap: 4 }]}>
                    <Icon icon={Check} size={16} strokeWidth={3} />
                    <Txt variant="small" weight="bold">Feito!</Txt>
                  </View>
                ) : (
                  <Eyebrow tone="default">Combinar dia</Eyebrow>
                )}
              </Card>
            );
          })}
        </View>
      ) : null}

      <Sheet visible={!!confirm} onClose={() => setConfirm(null)} title={`Trocar ${confirm?.cost} pontos?`} description={`${confirm?.title} — depois vocês combinam o dia.`}>
        {confirm ? <IconTile name={confirm.icon} size="lg" /> : null}
        <Button
          label="Sim, trocar"
          size="lg"
          onPress={() => {
            if (confirm && redeem(confirm.id, childId)) announce("Troca feita! Agora é combinar o dia.");
            setConfirm(null);
          }}
        />
        <Button label="Agora não" variant="ghost" onPress={() => setConfirm(null)} />
      </Sheet>

      <Sheet visible={!!idea} onClose={() => setIdea(null)} title="Sua ideia" description="Os responsáveis decidem quantos pontos vale.">
        {idea ? (
          <>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }} accessibilityRole="radiogroup">
              {IDEA_ICON_CHOICES.map((i) => (
                <Pressable
                  key={i}
                  accessibilityRole="radio"
                  accessibilityLabel={`Ícone ${i}`}
                  accessibilityState={{ checked: idea.icon === i }}
                  onPress={() => setIdea({ ...idea, icon: i })}
                  style={[
                    { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: t.borderWidth, borderColor: idea.icon === i ? t.colors.ink : "transparent", backgroundColor: idea.icon === i ? t.colors.highlight : t.colors.muted },
                    idea.icon === i ? t.relief(2) : null,
                  ]}
                >
                  <AppIcon name={i} size={24} color={idea.icon === i ? t.colors.onHighlight : undefined} />
                </Pressable>
              ))}
            </View>
            <TextInput
              accessibilityLabel="O que você gostaria de fazer?"
              placeholder="O que você gostaria de fazer?"
              placeholderTextColor={t.colors.mutedForeground}
              value={idea.title}
              onChangeText={(title) => setIdea({ ...idea, title })}
              style={{ minHeight: 52, borderRadius: 999, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: t.colors.card, paddingHorizontal: 18, fontSize: 17 * t.fontScale, color: t.colors.foreground }}
            />
            <Button
              label="Enviar ideia"
              size="lg"
              disabled={!idea.title.trim()}
              onPress={() => {
                suggest(childId, idea.title.trim(), idea.icon);
                setIdea(null);
                announce("Ideia enviada!");
              }}
            />
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}
