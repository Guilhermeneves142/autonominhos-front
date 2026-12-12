# Autonominhos — Hackathon Fase 5 (Parenting Tools)

Protótipo visual navegável das duas visões — **responsável** e **criança** — sem backend
(os dados ficam no `localStorage` do navegador).

| Repositório | Conteúdo |
|---|---|
| **autonominhos-front** (este) | Web (Next.js), Mobile (Expo), pacotes compartilhados e a documentação |
| [autonominhos-back](https://github.com/Guilhermeneves142/autonominhos-back) | API NestJS + PostgreSQL ([ADR-0018](docs/adr/0018-backend-nestjs-postgresql.md)) |

Vai trabalhar aqui? Comece pelo [CLAUDE.md](CLAUDE.md) (regras do projeto e instruções para o Claude Code).

## Rodar

```bash
pnpm install
pnpm dev:web        # Web (pais + criança): http://localhost:3000
pnpm dev:mobile     # Expo (criança): QR code p/ Expo Go; tecle w para abrir no navegador
pnpm test           # testes (domínio + tokens do design system)
pnpm lint           # ESLint + guarda do design system
```

## Roteiro de demo

| Onde | O que ver |
|---|---|
| `/` | Entrada; botão para **reiniciar a demo** |
| `/login` → `/parents` | Visão semanal, fila de confirmação (individual ou em lote), tarefas, recompensas, agenda escolar (sync FIAP School simulado), família (vários responsáveis + histórico), notificações, acessibilidade |
| `/sign-up` | Primeiro acesso: conta → filhos → acessibilidade de cada um |
| `/profiles` → `/child` | Escolher Lia (7, modo simples + fonte grande), Theo (11, baixo estímulo) ou Bia (15, tema escuro) |
| Tarefa | Passos guiados, timer visual, **modo foco**, pedir ajuda, foto |
| Progresso / Loja | Maestria por habilidade, troca de pontos por experiências |

PIN para sair do modo criança: **1234**.

**Mobile (Expo):** a visão da criança — Quem vai usar? → Meu dia → tarefa guiada (timer, modo foco,
ajuda, foto) → Progresso → Loja, com as mesmas preferências de acessibilidade de cada criança.
Os dados do celular são locais ao aparelho (não sincronizam com a Web até existir backend).

## Estrutura

```
apps/web         Next.js 16 + Tailwind v4 + shadcn/ui (protótipo)
apps/mobile      Expo SDK 58 + Expo Router (visão da criança)
packages/domain  Tipos, regras, textos e dados de exemplo (compartilhado)
packages/store   Estado (Zustand) + seletores, usado pelos dois apps; cada app injeta o storage
packages/tokens  Design tokens (cores, fontes, medidas) — fonte única da Web e do celular
packages/api     Cliente e tipos gerados do contrato OpenAPI do autonominhos-back (ADR-0019)
scripts/         Guarda do design system (check-design-system.mjs)
docs/            Briefing, pesquisa, arquitetura, design system e ADRs (0001–0017)
prints/          Prints de todas as telas
```

## Visual

Design System **"Caderno"** (inspirado no cutia.io): papel quadriculado, contorno em tinta, sombra carimbada, marca-texto amarelo, ícones Lucide. Tudo em [docs/07-design-system.md](docs/07-design-system.md).

Para mudar uma cor ou medida, edite `packages/tokens/src/index.ts` e rode:

```
pnpm --filter @app/tokens build:css   # regera apps/web/src/app/tokens.css
pnpm --filter @app/tokens test        # confere sincronia e contraste
```

## Prints

`prints/web/desktop`, `prints/web/celular` e `prints/mobile`: todas as telas do protótipo em PNG.
