import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque";
import { InstrumentSans_400Regular, InstrumentSans_700Bold } from "@expo-google-fonts/instrument-sans";
import { JetBrainsMono_700Bold } from "@expo-google-fonts/jetbrains-mono";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { connectStorage } from "@app/store";
import { deviceStorage } from "@/lib/storage";
import { ThemeProvider, useTheme } from "@/lib/theme";

SplashScreen.preventAutoHideAsync();

function Navigator() {
  const t = useTheme();
  return (
    <>
      <StatusBar style={t.dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.colors.background }, animation: t.reducedMotion ? "none" : "default" }} />
    </>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  // If a font fails, the app keeps going with the system font (fontsError).
  const [fontsLoaded, fontsError] = useFonts({ BricolageGrotesque_800ExtraBold, InstrumentSans_400Regular, InstrumentSans_700Bold, JetBrainsMono_700Bold });
  const fontsDone = fontsLoaded || !!fontsError;

  useEffect(() => {
    Promise.resolve(connectStorage(deviceStorage)).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready && fontsDone) SplashScreen.hideAsync();
  }, [ready, fontsDone]);

  if (!ready || !fontsDone) return null;
  return (
    <ThemeProvider>
      <Navigator />
    </ThemeProvider>
  );
}
