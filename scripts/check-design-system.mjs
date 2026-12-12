#!/usr/bin/env node
// "Caderno" Design System guard (docs/07-design-system.md).
// Fails (exit 1) if the apps' code strays from the visual standard. Runs in `pnpm lint`.
// For a legitimate exception, append on the same line: // ds-ok: <reason>
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TARGETS = ["apps/web/src", "apps/mobile/src"];
const SKIP = [/node_modules/, /\.next/, /apps[\\/]web[\\/]src[\\/]app[\\/]tokens\.css$/];

const TW_PALETTE = "slate|gray|zinc|neutral|stone|red|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const TW_PREFIX = "bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow|divide|placeholder|caret|accent";

/** [id, regex, message, applies to] */
const RULES = [
  ["cor-solta", /#[0-9a-fA-F]{3,8}\b|\brgba?\(\s*\d/, "Cor literal. Use um token (Web: classes bg-ink, text-leaf…; mobile: t.colors.*). Valores novos vão em packages/tokens.", /\.(tsx?|css)$/],
  ["paleta-tailwind", new RegExp(`\\b(${TW_PREFIX})-(${TW_PALETTE})-\\d{2,3}\\b|\\b(${TW_PREFIX})-(black|white)\\b`), "Cor da paleta padrão do Tailwind. Use os tokens do DS (ink, highlight, leaf, pool, orange, muted…).", /\.tsx?$/],
  ["sombra-borrada", /\bshadow-(xs|sm|md|lg|xl|2xl|inner)\b|drop-shadow|backdrop-blur|\bblur-(xs|sm|md|lg|xl)\b|shadowRadius|shadowOpacity|elevation:/, "Sombra com desfoque/vidro. O DS usa só a sombra carimbada: shadow-[Npx_Npx_0_0_var(--ink-shadow)] na Web, t.relief(n) no mobile.", /\.tsx?$/],
  ["gradiente", /bg-gradient|bg-linear|linear-gradient|LinearGradient/, "Gradiente não faz parte do DS (exceção: a utility .mark no globals.css).", /\.tsx?$/],
  ["emoji", /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B06}\u{2B07}\u{2194}-\u{21FF}]/u, "Emoji/símbolo na interface. Use um ícone Lucide (AppIcon/IconTile ou import de lucide-react / lucide-react-native).", /\.tsx?$/],
  ["outra-lib-de-icone", /from ["'](react-icons|@heroicons|@radix-ui\/react-icons|@expo\/vector-icons|@tabler|phosphor-react|@phosphor-icons)/, "Só Lucide é permitido como biblioteca de ícones.", /\.tsx?$/],
  ["fonte-solta", /fontFamily:\s*["']|font-\[|font-family:\s*["'][^v]/, "Fonte fora do DS. Web: font-sans / font-display / font-mono; mobile: <Txt> ou FONTS.*.", /\.(tsx?|css)$/],
];
const PER_APP = [
  ["lucide-errado", /from ["']lucide-react["']/, "No mobile importe de lucide-react-native.", /apps[\\/]mobile/],
  ["lucide-errado", /from ["']lucide-react-native["']/, "Na Web importe de lucide-react.", /apps[\\/]web/],
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (SKIP.some((r) => r.test(p))) continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const problems = [];
for (const target of TARGETS) {
  for (const file of walk(join(ROOT, target))) {
    const rel = relative(ROOT, file).split(sep).join("/");
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      if (line.includes("ds-ok:")) return;
      const trimmed = line.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;
      for (const [id, re, msg, applies] of RULES) {
        if (applies.test(file) && re.test(line) && !(id === "gradiente" && file.endsWith("globals.css"))) problems.push(`${rel}:${i + 1}  [${id}] ${msg}\n    ${trimmed.slice(0, 140)}`);
      }
      for (const [id, re, msg, where] of PER_APP) {
        if (where.test(file) && re.test(line)) problems.push(`${rel}:${i + 1}  [${id}] ${msg}`);
      }
    });
  }
}

if (problems.length) {
  console.error(`\nDesign System "Caderno": ${problems.length} problema(s). Veja docs/07-design-system.md\n`);
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log('Design System "Caderno": nenhum problema encontrado.');
