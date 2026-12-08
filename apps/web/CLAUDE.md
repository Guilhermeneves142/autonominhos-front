# apps/web — Claude

Siga primeiro o [CLAUDE.md da raiz](../../CLAUDE.md) (regras do projeto e do Design System "Caderno").

## Este não é o Next.js que você conhece

Next.js 16 mudou APIs, convenções e estrutura de arquivos. Antes de escrever código, leia o guia
correspondente em `node_modules/next/dist/docs/` (no monorepo, resolva a partir desta pasta) e
respeite os avisos de depreciação.

- App Router em `src/app/`; código que não é rota fica fora de `app/` (`src/components`, `src/lib`).
- UI: `src/components/ui/*` (shadcn base-nova sobre Base UI, já restilizado) e `src/components/app/*`.
- Tema: `src/app/globals.css` importa `src/app/tokens.css`, **gerado** por `pnpm tokens` (não edite à mão).
- Dependência nova: `pnpm --filter web add <pkg>`.
- A geração automática de `AGENTS.md` pelo `next dev` está desligada em `next.config.ts`
  (`agentRules: false`): as instruções do projeto vivem só nos `CLAUDE.md`.
