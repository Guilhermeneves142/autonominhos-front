import { View } from "react-native";
import { MASTERY_LEVELS } from "@app/domain";
import { useApp, useSkills, useWeekStats } from "@app/store";
import { ChildHeader } from "@/components/child-header";
import { Gift, HandHeart, Lock, Rocket, Star, TreeDeciduous, Trophy } from "lucide-react-native";
import { AppIcon, IconTile } from "@/components/icon";
import { Bar, Card, Eyebrow, Screen, Txt, styles } from "@/components/ui";
import { useTheme } from "@/lib/theme";

/** Progress per domain (Montessori): no ranking and no comparison between siblings. */
export default function Progress() {
  const t = useTheme();
  const childId = useApp((s) => s.activeChildId)!;
  const skills = useSkills(childId);
  const week = useWeekStats(childId);
  const helpCount = useApp((s) => s.helpRequests.filter((h) => h.childId === childId).length);
  const redeemed = useApp((s) => s.redemptions.some((r) => r.childId === childId));

  const achievements = [
    { icon: Rocket, title: "Semana começou", got: week.done > 0 },
    { icon: Trophy, title: "Dez de dez", got: week.done >= 10 },
    { icon: TreeDeciduous, title: "Consigo sozinho", got: skills.some((s) => s.mastery.index >= 2) },
    { icon: HandHeart, title: "Pedir ajuda é coragem", got: helpCount > 0 },
    { icon: Gift, title: "Primeira experiência", got: redeemed },
    { icon: Star, title: "Ensino os outros", got: skills.some((s) => s.mastery.index === 3) },
  ];

  return (
    <Screen>
      <ChildHeader />
      <View style={{ gap: 4 }}>
        <Eyebrow tone="success">Sem ranking, sem comparação</Eyebrow>
        <Txt variant="display" accessibilityRole="header">
          Meu <Txt variant="display" tone="onHighlight" style={{ backgroundColor: t.colors.highlight }}> progresso </Txt>
        </Txt>
      </View>

      <Txt variant="heading" accessibilityRole="header">O que estou aprendendo</Txt>
      {skills.map(({ skill, mastery }) => (
        <Card key={skill.id} accessibilityLabel={`${skill.name}: ${mastery.label}${mastery.next ? `, faltam ${mastery.toNext} para ${mastery.next}` : ""}`}>
          <View style={styles.row}>
            <IconTile name={skill.icon} size="md" />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="heading">{skill.name}</Txt>
              <View style={[styles.row, { gap: 6 }]}>
                <AppIcon name={mastery.icon} size={16} color={t.colors.leaf} />
                <Txt weight="bold">{mastery.label}</Txt>
              </View>
            </View>
          </View>
          {!t.simple ? (
            <View style={{ flexDirection: "row", gap: 4 }}>
              {MASTERY_LEVELS.map((l, i) => (
                <View key={l.label} style={{ flex: 1, height: 12, borderRadius: 6, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: i < mastery.index ? t.colors.leaf : i === mastery.index ? t.colors.highlight : t.colors.card }} />
              ))}
            </View>
          ) : null}
          <Bar value={mastery.progress} />
          <Txt variant="small" tone="muted">
            {mastery.next ? `Mais ${mastery.toNext} ${mastery.toNext === 1 ? "vez" : "vezes"} para "${mastery.next}"` : "Você domina isso! Pode ensinar alguém."}
          </Txt>
        </Card>
      ))}

      <Txt variant="heading" accessibilityRole="header">Minha semana</Txt>
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 6 }}>
          {week.byDay.map((d) => {
            const ratio = d.total ? d.done / d.total : 0;
            return (
              <View key={d.date} style={{ flex: 1, alignItems: "center", gap: 4 }} accessible accessibilityLabel={`${d.label}: ${d.done} de ${d.total}`}>
                <View style={{ height: 80, width: "70%", borderRadius: 10, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: t.colors.card, justifyContent: "flex-end", overflow: "hidden" }}>
                  <View style={{ height: `${ratio * 100}%`, backgroundColor: t.colors.leaf }} />
                </View>
                <Txt variant="caption" mono>{d.label}</Txt>
              </View>
            );
          })}
        </View>
        <Txt tone="muted" align="center">{week.done} tarefas feitas nesta semana</Txt>
      </Card>

      {!t.simple ? (
        <>
          <Txt variant="heading" accessibilityRole="header">Conquistas</Txt>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {achievements.map((a) => (
              <View
                key={a.title}
                accessible
                accessibilityLabel={`${a.title}, ${a.got ? "conquistada" : "ainda não"}`}
                style={[
                  { width: "31%", flexGrow: 1, minHeight: 120, borderRadius: 20, padding: 10, alignItems: "center", justifyContent: "center", gap: 6, borderWidth: t.borderWidth, borderStyle: a.got ? "solid" : "dashed", borderColor: a.got ? t.colors.ink : t.colors.ink + "55", backgroundColor: a.got ? t.colors.highlightSoft : "transparent" },
                  a.got ? t.relief(3) : null,
                ]}
              >
                <IconTile icon={a.got ? a.icon : Lock} tone={a.got ? "highlight" : "paper"} size="sm" />
                <Txt variant="small" weight="bold" align="center" tone={a.got ? "default" : "muted"}>{a.title}</Txt>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
