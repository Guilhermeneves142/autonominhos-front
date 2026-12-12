import { Redirect, Stack } from "expo-router";
import { useApp } from "@app/store";
import { useTheme } from "@/lib/theme";

/** Child area: only exists with an active child on the device. */
export default function ChildArea() {
  const t = useTheme();
  const activeChildId = useApp((s) => s.activeChildId);
  if (!activeChildId) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.colors.background }, animation: t.reducedMotion ? "none" : "default" }} />;
}
