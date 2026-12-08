import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrastDark, contrastLight, dark, light, paletteFor, toCss } from "./index";

/** Luminância relativa (WCAG 2.x). */
function lum(hex: string) {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe("tokens", () => {
  it("o CSS da Web está em dia com os tokens", () => {
    const css = readFileSync(fileURLToPath(new URL("../../../apps/web/src/app/tokens.css", import.meta.url)), "utf8");
    expect(css.replace(/\r\n/g, "\n")).toBe(toCss());
  });

  it("claro e escuro têm as mesmas chaves", () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });

  const pairs: [string, keyof typeof light, keyof typeof light, number][] = [
    ["texto no papel", "foreground", "background", 7],
    ["texto no cartão", "foreground", "card", 7],
    ["texto secundário", "mutedForeground", "card", 4.5],
    ["texto no marca-texto", "onHighlight", "highlight", 7],
    ["contorno no papel (não-texto)", "ink", "background", 3],
  ];
  for (const scheme of [
    { name: "claro", p: paletteFor({ dark: false, highContrast: false }) },
    { name: "escuro", p: paletteFor({ dark: true, highContrast: false }) },
  ]) {
    for (const [label, fg, bg, min] of pairs) {
      it(`${scheme.name}: ${label} ≥ ${min}:1`, () => {
        expect(ratio(scheme.p[fg], scheme.p[bg])).toBeGreaterThanOrEqual(min);
      });
    }
  }

  it("alto contraste chega a 7:1 no texto secundário", () => {
    for (const p of [{ ...light, ...contrastLight }, { ...dark, ...contrastDark }]) {
      expect(ratio(p.mutedForeground, p.card)).toBeGreaterThanOrEqual(7);
      expect(ratio(p.foreground, p.background)).toBeGreaterThanOrEqual(7);
    }
  });
});
