import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { ArrowLeft, Camera, Check, CheckCheck, Focus, Hand, HandHeart, MessageCircle, Play, Send, Star, X } from "lucide-react-native";
import { encouragement, masteryFor, type IconName } from "@app/domain";
import { useApp, useSkills } from "@app/store";
import { Sheet } from "@/components/sheet";
import { AppIcon, Icon, IconTile } from "@/components/icon";
import { Button, Card, Eyebrow, Pill, Screen, Txt, styles } from "@/components/ui";
import { VisualTimer } from "@/components/visual-timer";
import { announce, useTheme } from "@/lib/theme";

const backHome = () => (router.canGoBack() ? router.back() : router.replace("/child"));

export default function GuidedTask() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const childId = useApp((s) => s.activeChildId)!;
  const occ = useApp((s) => s.occurrences.find((o) => o.id === id));
  const template = useApp((s) => s.templates.find((x) => x.id === occ?.templateId));
  const guardianName = useApp((s) => s.guardians.find((g) => g.id === s.currentGuardianId)?.name ?? "seu responsável");
  const helpSent = useApp((s) => s.helpRequests.some((h) => h.occurrenceId === id && !h.acknowledgedBy));
  const helpAcked = useApp((s) => s.helpRequests.some((h) => h.occurrenceId === id && h.acknowledgedBy));
  const start = useApp((s) => s.startTask);
  const toggleStep = useApp((s) => s.toggleStep);
  const finish = useApp((s) => s.finishTask);
  const requestHelp = useApp((s) => s.requestHelp);
  const skills = useSkills(childId);

  const [focus, setFocus] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [justFinished, setResult] = useState<null | "completed" | "submitted">(null);
  const result = justFinished ?? (occ && (occ.status === "submitted" || occ.status === "completed") ? occ.status : null);

  if (!occ || !template) {
    return (
      <Screen>
        <Txt variant="title" align="center">Tarefa não encontrada</Txt>
        <Button label="Voltar para Meu dia" onPress={backHome} />
      </Screen>
    );
  }

  const steps = template.steps.length ? template.steps : [{ id: "unica", label: template.title }];
  const started = !["scheduled", "try_again"].includes(occ.status);
  const doneSteps = occ.completedSteps;
  const currentIdx = steps.findIndex((s) => !doneSteps.includes(s.id));
  const allDone = currentIdx === -1;
  const current = steps[currentIdx];
  const skill = skills.find((s) => s.skill.id === template.skillId);

  const complete = (evidence?: string) => {
    const to = finish(occ.id, evidence);
    setFocus(false);
    setResult(to);
    announce(to === "completed" ? "Você terminou!" : `Enviado para ${guardianName} ver`);
  };
  const onFinish = () => (template.confirmationLevel === "photo" ? setPhotoOpen(true) : complete());
  const tapStep = (stepId: string) => {
    toggleStep(occ.id, stepId);
    const left = steps.filter((s) => !doneSteps.includes(s.id) && s.id !== stepId).length;
    announce(left ? `Faltam ${left} etapas` : "Todas as etapas feitas");
  };

  // ---------- Result ----------
  if (result) {
    const after = skill ? masteryFor(skill.xp) : null;
    return (
      <Screen style={{ justifyContent: "center", alignItems: "center" }}>
        <IconTile icon={result === "completed" ? Star : Send} tone={result === "completed" ? "highlight" : "blue"} size="xl" style={{ marginBottom: 8 }} />
        <Txt variant="display" align="center" accessibilityLiveRegion="polite">
          {result === "completed" ? "Você terminou!" : `Enviado para ${guardianName} ver`}
        </Txt>
        <Txt tone="muted" align="center">
          {result === "completed" ? encouragement(template.title, steps.length) : "Assim que confirmarem, seus pontos entram. Enquanto isso, pode seguir para a próxima."}
        </Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          <Pill style={{ paddingVertical: 6, paddingHorizontal: 16 }}>
            <Icon icon={Star} size={18} color={t.colors.onHighlight} fill={t.colors.onHighlight} />
            <Txt variant="heading" mono tone="onHighlight">{result === "completed" ? `+${template.points}` : `${template.points} a caminho`}</Txt>
          </Pill>
          {skill && after ? (
            <Pill bg={t.colors.leafSoft} style={{ paddingVertical: 6, paddingHorizontal: 14 }}>
              <AppIcon name={after.icon} size={18} />
              <Txt weight="bold">{skill.skill.name}: {after.label}</Txt>
            </Pill>
          ) : null}
        </View>
        <Button label="Voltar para Meu dia" size="xl" style={{ alignSelf: "stretch", marginTop: 12 }} onPress={backHome} />
      </Screen>
    );
  }

  // ---------- Focus mode: only the current step and the timer ----------
  if (focus) {
    return (
      <Screen scroll={false} style={{ justifyContent: "center", alignItems: "center", gap: 20 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Sair do modo foco" onPress={() => setFocus(false)} style={{ position: "absolute", top: 8, right: 8, minHeight: 48, paddingHorizontal: 16, justifyContent: "center" }}>
          <View style={[styles.row, { gap: 6 }]}>
            <Icon icon={X} size={20} />
            <Txt weight="bold">Sair do foco</Txt>
          </View>
        </Pressable>
        <IconTile name={template.icon} size="lg" />
        <Txt weight="bold" tone="muted">{template.title}</Txt>
        <VisualTimer minutes={template.estimatedMinutes} autoStart big />
        {current ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Etapa ${currentIdx + 1} de ${steps.length}: ${current.label}. Toque quando terminar.`}
            onPress={() => tapStep(current.id)}
            style={({ pressed }) => [
              { alignSelf: "stretch", minHeight: 104, gap: 6, borderRadius: 28, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: pressed ? t.colors.highlightSoft : t.colors.card, alignItems: "center", justifyContent: "center", padding: 16 },
              pressed ? null : t.relief(5),
            ]}
          >
            <Eyebrow>Etapa {currentIdx + 1} de {steps.length} · toque quando terminar</Eyebrow>
            <Txt variant="title" align="center">{current.label}</Txt>
          </Pressable>
        ) : (
          <Button label="Terminei!" icon={CheckCheck} size="xl" style={{ alignSelf: "stretch" }} onPress={onFinish} />
        )}
        <Txt variant="small" tone="muted" align="center">Avisos do app silenciados enquanto você foca.</Txt>
        <PhotoSheet visible={photoOpen} icon={template.icon} onClose={() => setPhotoOpen(false)} onSend={() => { setPhotoOpen(false); complete("foto.jpg"); }} />
      </Screen>
    );
  }

  // ---------- Guided task ----------
  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar para Meu dia" onPress={backHome} style={[styles.row, { minHeight: 48, gap: 8, alignSelf: "flex-start" }]}>
        <Icon icon={ArrowLeft} size={20} />
        <Txt weight="bold">Meu dia</Txt>
      </Pressable>

      <View style={styles.row}>
        <IconTile name={template.icon} size="lg" />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="display" accessibilityRole="header">{template.title}</Txt>
          <View style={[styles.row, { gap: 6 }]}>
            <Txt variant="small" mono tone="muted">
              {template.estimatedMinutes} min · {steps.length} {steps.length === 1 ? "etapa" : "etapas"} ·
            </Txt>
            <Icon icon={Star} size={14} color={t.colors.mutedForeground} fill={t.colors.mutedForeground} />
            <Txt variant="small" mono tone="muted">{template.points}</Txt>
          </View>
        </View>
      </View>

      {occ.status === "try_again" && occ.note ? (
        <Card tone="success" flat style={styles.row}>
          <Icon icon={MessageCircle} size={20} />
          <Txt style={{ flex: 1 }}>{guardianName}: “{occ.note}”</Txt>
        </Card>
      ) : null}
      {helpAcked ? (
        <Card tone="success" flat style={styles.row}>
          <Icon icon={HandHeart} size={22} />
          <Txt weight="bold" style={{ flex: 1 }} accessibilityLiveRegion="polite">{guardianName} viu seu pedido e está indo te ajudar.</Txt>
        </Card>
      ) : null}

      {!started ? (
        <Card style={{ alignItems: "center", gap: 16, padding: 20 }}>
          <VisualTimer minutes={template.estimatedMinutes} controls={false} />
          <Button label="Começar" icon={Play} iconFill size="xl" style={{ alignSelf: "stretch" }} onPress={() => start(occ.id)} />
          <Button label="Modo foco" accessibilityLabel="Começar no modo foco" icon={Focus} variant="outline" size="lg" style={{ alignSelf: "stretch" }} onPress={() => { start(occ.id); setFocus(true); }} />
        </Card>
      ) : (
        <>
          {t.simple && current ? <Txt weight="bold" tone="muted" align="center">Etapa {currentIdx + 1} de {steps.length}</Txt> : null}
          <View style={{ gap: 10 }} accessibilityLabel="Etapas">
            {steps.map((s, i) => {
              const done = doneSteps.includes(s.id);
              const isCurrent = i === currentIdx;
              if (t.simple && !isCurrent) return null;
              return (
                <Pressable
                  key={s.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  accessibilityLabel={`Etapa ${i + 1}: ${s.label}`}
                  onPress={() => tapStep(s.id)}
                  style={[
                    styles.row,
                    {
                      minHeight: 76,
                      padding: 14,
                      borderRadius: 22,
                      borderWidth: t.borderWidth,
                      borderColor: isCurrent || done ? t.colors.ink : t.colors.ink + "40",
                      backgroundColor: done ? t.colors.leafSoft : isCurrent ? t.colors.highlightSoft : t.colors.card,
                    },
                    isCurrent && !done ? t.relief(4) : null,
                  ]}
                >
                  <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: t.borderWidth, borderColor: t.colors.ink, backgroundColor: done ? t.colors.leaf : t.colors.card, alignItems: "center", justifyContent: "center" }}>
                    {done ? <Icon icon={Check} size={22} color={t.colors.successForeground} strokeWidth={3} /> : <Txt mono weight="black">{i + 1}</Txt>}
                  </View>
                  <Txt variant="heading" weight="bold" style={{ flex: 1, textDecorationLine: done ? "line-through" : "none", opacity: done ? 0.7 : 1 }}>{s.label}</Txt>
                  {isCurrent && !done ? <Pill><Eyebrow tone="onHighlight">Agora</Eyebrow></Pill> : null}
                </Pressable>
              );
            })}
          </View>
          {allDone ? (
            <Button label={template.confirmationLevel === "photo" ? "Tirar foto e enviar" : "Terminei!"} icon={template.confirmationLevel === "photo" ? Camera : CheckCheck} size="xl" onPress={onFinish} />
          ) : (
            <Txt tone="muted" align="center">{doneSteps.length} de {steps.length} etapas · toque na etapa quando terminar</Txt>
          )}
          <Card style={{ alignItems: "center", gap: 12 }}>
            <VisualTimer minutes={template.estimatedMinutes} autoStart={occ.status === "in_progress"} />
            <Button label="Modo foco" icon={Focus} variant="soft" size="lg" style={{ alignSelf: "stretch" }} onPress={() => setFocus(true)} />
          </Card>
        </>
      )}

      <Button label={helpSent ? "Ajuda a caminho…" : "Preciso de ajuda"} icon={Hand} variant="outline" size="lg" disabled={helpSent} onPress={() => setHelpOpen(true)} />

      <Sheet
        visible={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Pedir ajuda?"
        description={`Pedir ajuda é coisa de quem está aprendendo. ${guardianName} vai receber um aviso — você não perde nada.`}
      >
        <Button label="Sim, avisar" icon={Hand} size="lg" onPress={() => { requestHelp(occ.id); setHelpOpen(false); announce("Pedido de ajuda enviado"); }} />
        <Button label="Agora não" variant="ghost" onPress={() => setHelpOpen(false)} />
      </Sheet>
      <PhotoSheet visible={photoOpen} icon={template.icon} onClose={() => setPhotoOpen(false)} onSend={() => { setPhotoOpen(false); complete("foto.jpg"); }} />
    </Screen>
  );
}

function PhotoSheet({ visible, icon, onClose, onSend }: { visible: boolean; icon: IconName; onClose: () => void; onSend: () => void }) {
  const t = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose} title="Mostre como ficou" description="No app final, a câmera abre aqui. No protótipo, simulamos a foto.">
      <View style={{ height: 160, borderRadius: 20, borderWidth: t.borderWidth, borderStyle: "dashed", borderColor: t.colors.ink, backgroundColor: t.colors.poolSoft, alignItems: "center", justifyContent: "center" }}>
        <IconTile name={icon} tone="paper" size="lg" />
      </View>
      <Button label="Enviar foto" icon={Camera} size="lg" onPress={onSend} />
      <Button label="Cancelar" variant="ghost" onPress={onClose} />
    </Sheet>
  );
}
