import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { PERIODS, SCHOOL_KIND_LABEL, STATUS_LABEL, type Period, type TimelineItem } from "@app/domain";
import { currentPeriod, useApp, useTimeline, whenLabel } from "@app/store";
import { ChildHeader } from "@/components/child-header";
import { ArrowDown, ArrowUp, Check, MessageCircle, Play, Rainbow, School } from "lucide-react-native";
import { AppIcon, Icon, IconTile, toneColor } from "@/components/icon";
import { Button, Card, Eyebrow, IconButton, Pill, Screen, Txt, styles } from "@/components/ui";
import { useTheme } from "@/lib/theme";

type TaskItem = Extract<TimelineItem, { kind: "tarefa" }>;

const OPEN = ["agendada", "em_andamento", "pausada", "tentar_de_novo"];
const isOpen = (i: TaskItem) => OPEN.includes(i.occurrence.status);
const isDone = (i: TaskItem) => ["concluida", "enviada"].includes(i.occurrence.status);
const openTask = (id: string) => router.push({ pathname: "/crianca/tarefa/[id]", params: { id } });

function HeroTask({ item }: { item: TaskItem }) {
  const t = useTheme();
  const { template: tpl, occurrence: o } = item;
  const verb = o.status === "em_andamento" || o.status === "pausada" ? "Continuar" : o.status === "tentar_de_novo" ? "Tentar de novo" : "Começar";
  return (
    <View
      accessibilityLabel={`Agora: ${tpl.title}`}
      style={[{ borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: t.colors.card, borderRadius: 28, padding: 20, alignItems: "center", gap: 8 }, t.relief(6)]}
    >
      <Pill style={{ alignSelf: "center" }}><Eyebrow tone="onHighlight">Agora</Eyebrow></Pill>
      <IconTile name={tpl.icon} size="xl" style={{ marginVertical: 8 }} />
      <Txt variant="display" align="center">{tpl.title}</Txt>
      <Txt variant="small" mono tone="muted" align="center">
        {tpl.time} · {tpl.estimatedMinutes} min{tpl.steps.length ? ` · ${tpl.steps.length} etapas` : ""}
      </Txt>
      {o.status === "tentar_de_novo" && o.note ? (
        <Card tone="success" flat style={[styles.row, { alignSelf: "stretch" }]}>
          <Icon icon={MessageCircle} size={20} />
          <Txt style={{ flex: 1 }}>“{o.note}”</Txt>
        </Card>
      ) : null}
      <Button label={verb} icon={Play} iconFill size="xl" style={{ alignSelf: "stretch", marginTop: 8 }} onPress={() => openTask(o.id)} />
    </View>
  );
}

function ChoiceCard({ items, title }: { items: TaskItem[]; title: string }) {
  const t = useTheme();
  const choose = useApp((s) => s.chooseOption);
  return (
    <View style={{ borderWidth: t.borderWidth, borderStyle: "dashed", borderColor: t.colors.ink, backgroundColor: t.colors.leafSoft, borderRadius: 28, padding: 16, gap: 10 }}>
      <Pill bg={t.colors.card}><Eyebrow tone="default">Eu escolho</Eyebrow></Pill>
      <Txt variant="title">{title}</Txt>
      <Txt tone="muted">Escolha uma. Você decide!</Txt>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {items.map((i) => (
          <Pressable
            key={i.occurrence.id}
            accessibilityRole="button"
            accessibilityLabel={`Escolher ${i.template.title}`}
            onPress={() => choose(i.occurrence.id)}
            style={({ pressed }) => [
              {
                flex: 1,
                minHeight: 150,
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: 10,
                borderRadius: 20,
                backgroundColor: pressed ? t.colors.highlightSoft : t.colors.card,
                borderWidth: t.borderWidth,
                borderColor: t.colors.ink,
              },
              pressed ? null : t.relief(3),
            ]}
          >
            <IconTile name={i.template.icon} size="md" />
            <Txt weight="black" align="center">{i.template.title}</Txt>
            <Txt variant="caption" mono tone="muted">{i.template.estimatedMinutes} min</Txt>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function MyDay() {
  const t = useTheme();
  const childId = useApp((s) => s.activeChildId)!;
  const child = useApp((s) => s.children.find((c) => c.id === childId));
  const groups = useApp((s) => s.choiceGroups);
  const allEvents = useApp((s) => s.schoolEvents);
  const moveOrder = useApp((s) => s.moveOrder);
  const timeline = useTimeline(childId);

  const [period, setPeriod] = useState<Period>(() => {
    const order: Period[] = ["manha", "tarde", "noite"];
    const now = currentPeriod();
    const hasOpen = (p: Period) => timeline.some((i) => i.kind === "tarefa" && i.period === p && isOpen(i));
    return order.slice(order.indexOf(now)).find(hasOpen) ?? now;
  });

  const tomorrow = useMemo(() => allEvents.filter((e) => e.childId === childId && whenLabel(e.date) === "amanhã"), [allEvents, childId]);

  const tasks = timeline.filter((i): i is TaskItem => i.kind === "tarefa" && i.occurrence.status !== "nao_realizada");
  const dayDone = tasks.filter(isDone).length;
  const inPeriod = timeline.filter((i) => i.period === period);
  const periodTasks = inPeriod.filter((i): i is TaskItem => i.kind === "tarefa" && i.occurrence.status !== "nao_realizada");
  const school = inPeriod.filter((i) => i.kind === "escola");

  const pendingChoice = (() => {
    const byGroup = new Map<string, TaskItem[]>();
    periodTasks.forEach((i) => {
      const g = i.template.choiceGroupId;
      if (g) byGroup.set(g, [...(byGroup.get(g) ?? []), i]);
    });
    for (const [gid, items] of byGroup) {
      if (items.length > 1 && items.every((i) => i.occurrence.status === "agendada")) {
        return { title: groups.find((g) => g.id === gid)?.title ?? "Escolha uma atividade", items };
      }
    }
    return null;
  })();

  const listTasks = periodTasks.filter((i) => !pendingChoice?.items.includes(i));
  const hero = listTasks.find(isOpen);
  const rest = listTasks.filter((i) => i !== hero);
  const next = pendingChoice ? hero : rest.find(isOpen);

  if (!child) return null;
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const periodBg: Record<Period, string> = { manha: toneColor(t.colors, "yellow"), tarde: toneColor(t.colors, "blue"), noite: toneColor(t.colors, "lilac") };

  return (
    <Screen>
      <ChildHeader />

      <View style={{ gap: 6 }}>
        <Txt variant="display" accessibilityRole="header">
          {hello}, <Txt variant="display" tone="onHighlight" style={{ backgroundColor: t.colors.highlight }}> {child.name}! </Txt>
        </Txt>
        <Txt tone="muted">
          Hoje você já fez <Txt weight="black">{dayDone} de {tasks.length}</Txt> tarefas.
        </Txt>
        <View style={{ flexDirection: "row", gap: 4 }} importantForAccessibility="no-hide-descendants">
          {tasks.map((i) => (
            <View key={i.occurrence.id} style={{ flex: 1, height: 14, borderRadius: 7, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: isDone(i) ? t.colors.leaf : t.colors.card }} />
          ))}
        </View>
      </View>

      {tomorrow.length > 0 && !t.simple ? (
        <Card tone="orange" flat style={styles.row}>
          <IconTile name={SCHOOL_KIND_LABEL[tomorrow[0].kind].icon} tone="paper" size="sm" />
          <Txt style={{ flex: 1 }}>
            <Txt weight="bold">Amanhã na escola: </Txt>
            {tomorrow[0].title}
            {tomorrow[0].subject ? ` · ${tomorrow[0].subject}` : ""}
          </Txt>
        </Card>
      ) : null}

      <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 8 }}>
        {PERIODS.map((p) => {
          const selected = period === p.id;
          return (
            <Pressable
              key={p.id}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={p.label}
              onPress={() => setPeriod(p.id)}
              style={[
                {
                  flex: 1,
                  minHeight: 68,
                  gap: 4,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 20,
                  backgroundColor: periodBg[p.id],
                  borderWidth: t.borderWidth,
                  borderColor: selected ? t.colors.ink : t.colors.ink + "33",
                },
                selected ? t.relief(3) : null,
              ]}
            >
              <AppIcon name={p.icon} size={22} />
              <Txt weight={selected ? "black" : "bold"}>{p.label}</Txt>
            </Pressable>
          );
        })}
      </View>

      {school.map((s) =>
        s.kind === "escola" ? (
          <Card key={s.event.id} tone="secondary" style={styles.row}>
            <IconTile icon={School} tone="paper" size="md" round />
            <View style={{ flex: 1 }}>
              <Eyebrow>Na escola · {s.time}</Eyebrow>
              <Txt variant="heading">{s.event.title}</Txt>
              {s.event.subject ? <Txt tone="muted">{s.event.subject}</Txt> : null}
            </View>
          </Card>
        ) : null,
      )}

      {pendingChoice ? <ChoiceCard items={pendingChoice.items} title={pendingChoice.title} /> : null}

      {hero && !(t.simple && pendingChoice) ? (
        <HeroTask item={hero} />
      ) : !pendingChoice ? (
        <Card tone="success" style={{ alignItems: "center", padding: 28 }}>
          <IconTile icon={Rainbow} tone="paper" size="lg" />
          <Txt variant="title" align="center">Tudo certo por aqui!</Txt>
          <Txt tone="muted" align="center">Nada esperando você neste período.</Txt>
        </Card>
      ) : null}

      {t.simple ? (
        next ? (
          <Txt tone="muted" align="center">
            Depois: <Txt weight="black">{next.template.title}</Txt>
          </Txt>
        ) : null
      ) : rest.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Txt variant="heading" accessibilityRole="header">
            Neste período <Txt variant="small" tone="muted">· você pode mudar a ordem</Txt>
          </Txt>
          {rest.map((i) => {
            const done = isDone(i);
            return (
              <View key={i.occurrence.id} style={[styles.row, { backgroundColor: done ? t.colors.leafSoft : t.colors.card, borderRadius: 20, padding: 12, borderWidth: t.borderWidth, borderColor: t.colors.ink }, done ? null : t.relief(3)]}>
                <IconTile name={i.template.icon} size="md" />
                <Pressable accessibilityRole="button" accessibilityLabel={`${i.template.title}, ${STATUS_LABEL[i.occurrence.status]}`} onPress={() => openTask(i.occurrence.id)} style={{ flex: 1, minHeight: 48, justifyContent: "center" }}>
                  <Txt variant="heading">{i.template.title}</Txt>
                  <Txt variant="caption" mono tone="muted">{i.template.time} · {STATUS_LABEL[i.occurrence.status]}</Txt>
                </Pressable>
                {done ? (
                  <View accessible accessibilityLabel="feita" style={{ width: 40, height: 40, borderRadius: 20, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: t.colors.leaf, alignItems: "center", justifyContent: "center" }}>
                    <Icon icon={Check} size={22} color={t.colors.successForeground} strokeWidth={3} />
                  </View>
                ) : (
                  <View style={{ gap: 4 }}>
                    <IconButton icon={ArrowUp} label={`Fazer ${i.template.title} antes`} onPress={() => moveOrder(i.occurrence.id, -1)} size={40} />
                    <IconButton icon={ArrowDown} label={`Fazer ${i.template.title} depois`} onPress={() => moveOrder(i.occurrence.id, 1)} size={40} />
                  </View>
                )}
              </View>
            );
          })}
        </View>
      ) : null}
    </Screen>
  );
}
