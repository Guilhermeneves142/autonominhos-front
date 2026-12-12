// Generates the Web's CSS variables from the tokens. Run: pnpm --filter @app/tokens build:css
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { toCss } from "../src/index.ts";

const out = fileURLToPath(new URL("../../../apps/web/src/app/tokens.css", import.meta.url));
writeFileSync(out, toCss());
console.log(`tokens.css atualizado: ${out}`);
