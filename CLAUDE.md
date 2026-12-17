# CLAUDE.md — Autonominhos (front)

Instruções para o Claude Code (e um bom ponto de partida para pessoas). É um **índice curto**: o conhecimento durável está em `docs/`. Se algo não está
neste repositório, trate como inexistente.

## O que é

App de rotina e autonomia infantil (Hackathon FIAP Fase 5). Monorepo pnpm + Turborepo:

| Pasta | O quê |
|---|---|
| `apps/web` | Next.js 16 + Tailwind v4 + shadcn (Base UI): visão dos pais **e** da criança |
| `apps/mobile` | Expo SDK 58 + Expo Router: visão da criança |
| `packages/domain` | Tipos, regras, textos de UX, dados de exemplo. TypeScript puro: **não importa nada** |
| `packages/store` | Zustand + seletores usados pelos dois apps |
| `packages/tokens` | **Design tokens** (fonte única de cores, fontes, medidas) |
| `packages/voice-agent` | Agente de voz em Code Mode ([ADR-0023](docs/adr/0023-agente-de-voz-code-mode.md), plano em [docs/08](docs/08-plano-agente-de-voz.md)): `pnpm --filter @app/voice-agent chat` |
| `packages/api` | Tipos **gerados** do OpenAPI do back + cliente `openapi-fetch` ([ADR-0019](docs/adr/0019-convencoes-da-api.md)). Não edite `schema.d.ts`: `pnpm --filter @app/api gen` |
| `docs/` | Briefing, pesquisa, arquitetura, domínio, **design system**, ADRs |

O back (NestJS + PostgreSQL, [ADR-0018](docs/adr/0018-backend-nestjs-postgresql.md)) fica em outro repositório: `autonominhos-back`.

## Antes de mexer

1. Leia o doc do assunto: [docs/README.md](docs/README.md) (índice) → ADR relevante em [docs/adr/](docs/adr/).
2. **Qualquer coisa visual:** leia [docs/07-design-system.md](docs/07-design-system.md) (seções 9, 12 e 13). Não invente estilo.
3. Next.js 16 e Expo SDK 58 mudaram APIs: leia `apps/web/CLAUDE.md` e `apps/mobile/CLAUDE.md` (carregados sozinhos quando você mexe nessas pastas).

## Regras do visual (Design System "Caderno") — inegociáveis

1. **Cor só por token.** Web: classes do tema (`bg-card`, `text-foreground`, `border-ink`, `bg-highlight`, `text-on-highlight`, `bg-leaf-soft`…). Mobile: `t.colors.*` de `useTheme()`. Nada de hex, `rgb()`, paleta padrão do Tailwind (`bg-blue-500`, `text-white`…). Cor nova → `packages/tokens/src/index.ts` + `pnpm tokens`.
2. **Contorno em tinta + sombra carimbada.** Componentes têm `border-2 border-ink` e sombra sólida `shadow-[Npx_Npx_0_0_var(--ink-shadow)]` (Web) ou `t.relief(n)` (mobile). **Proibido:** `shadow-sm/md/lg`, blur, `backdrop-blur`, gradiente, vidro, `elevation`.
3. **Amarelo (`highlight`) = a ação principal**, uma por tela. Texto sobre amarelo é **sempre** `text-on-highlight` / `t.colors.onHighlight`.
4. **Ícones só Lucide** (`lucide-react` na Web, `lucide-react-native` no mobile). **Nunca emoji.** Ícone de dado de domínio = `IconName` + `AppIcon`/`IconTile`. Ícone é decorativo; o texto ou o `aria-label` diz o que é.
5. **Fontes só as do DS:** `font-display` (Bricolage), `font-sans` (Instrument), `font-mono` (JetBrains). No mobile use `<Txt>` (props `variant`, `weight`, `mono`), nunca `fontFamily` solto.
6. **Use os componentes existentes antes de criar um:** Web `components/ui/*` (shadcn já restilizado) e `components/app/*`; mobile `components/ui.tsx`, `icon.tsx`. Componente novo segue as mesmas regras e entra na tabela da seção 9 do DS.
7. **Acessibilidade não é opcional:** alvo ≥ 48 pt na área da criança, rótulo acessível em todo controle, estado nunca só por cor, respeitar as preferências A01–A05 (fonte, contraste, espaçamento, movimento).
8. **Textos em pt-BR**, tom gentil e não punitivo ([ADR-0010](docs/adr/0010-gamificacao-nao-punitiva.md)).
9. **Código em inglês** (nomes, rotas, enums, códigos de erro); comentários, nomes de teste, o texto da interface e a documentação ficam em pt-BR ([ADR-0022](docs/adr/0022-codigo-em-ingles.md)).

Essas regras são verificadas por `pnpm check:ds` (roda dentro de `pnpm lint`). Exceção legítima: comentário `// ds-ok: <motivo>` na linha.

## Regras de código

- Regra de negócio fica em `packages/domain`; estado compartilhado em `packages/store`. Tela não reimplementa regra.
- Rotas: Web em `apps/web/src/app/` (App Router); mobile em `apps/mobile/src/app/` (Expo Router). Código que não é rota fica fora de `app/`.
- Dependência nova no mobile: `npx expo install <pkg>` (resolve versão do SDK). Na Web: `pnpm --filter web add <pkg>`.
- Não edite à mão: `apps/web/src/app/tokens.css` (gerado), `pnpm-lock.yaml`.

## Comandos

```bash
pnpm install
pnpm dev:web            # http://localhost:3000
pnpm dev:mobile         # Expo (tecla w abre no navegador)
pnpm lint               # ESLint dos apps + guarda do design system
pnpm test               # Vitest (domain + tokens: sincronia do CSS e contraste)
pnpm typecheck
pnpm tokens             # regera o CSS da Web a partir de packages/tokens
```

**Pronto = `pnpm lint`, `pnpm test` e `npx tsc --noEmit` (em cada app tocado) passando**, e a tela conferida no navegador (claro, escuro e alto contraste quando mexer em visual).

## Documentação

- Decisão de arquitetura nova → nova ADR em `docs/adr/NNNN-slug.md` + linha no `docs/adr/README.md`. ADR aceita não se edita: cria-se outra que a substitui.
- Mudou o DS (token, componente, regra) → atualize `docs/07-design-system.md` no mesmo commit.
- Prints das telas: `prints/` (regerar quando o visual mudar).

## Commits

Mensagens em português, no imperativo, curtas (`Adiciona filtro por filho na agenda`).
Não incluir linhas de coautoria nem menção a ferramentas de IA (`Co-Authored-By`, "Generated with" etc.).
