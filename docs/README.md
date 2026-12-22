# Hackathon Fase 5 — Parenting Tools (documentação)

Base de conhecimento do projeto final da Pós-Tech Front-End Engineering (FIAP).
Tudo o que foi decidido até aqui está registrado nestes arquivos. Cada decisão de
arquitetura tem uma ADR, e cada requisito do briefing aponta para a decisão que o atende.

> Nome do app: **a definir** (sugestões do briefing: LittleMakers, Tarefinhas,
> ToDoodles, Autonominhos, Mini Helpers, Tiny Tasks). Nos documentos usamos o
> nome de trabalho **"o app"**.

## Índice

| Documento | Conteúdo |
|---|---|
| [01-briefing.md](01-briefing.md) | Requisitos do PDF, com IDs rastreáveis (C01, P01, A01, T01…) |
| [02-pesquisa-mercado.md](02-pesquisa-mercado.md) | Benchmark de 15 apps, matriz de features, lacunas e o que copiar ou evitar |
| [03-fundamentos-pedagogicos.md](03-fundamentos-pedagogicos.md) | Montessori, autodeterminação e o que a pesquisa diz sobre recompensas e fontes para dislexia |
| [04-arquitetura.md](04-arquitetura.md) | Visão geral: monorepo, camadas, módulos, fluxo de dados |
| [05-dominio.md](05-dominio.md) | Entidades, máquina de estados da tarefa, regras de pontos e habilidades, esquema do banco |
| [06-matriz-requisitos.md](06-matriz-requisitos.md) | Requisito → decisão (ADR) → módulo → como testar → onde mostrar no vídeo |
| [07-design-system.md](07-design-system.md) | Design System "Caderno": tokens, tipografia, ícones, componentes, regras |
| [08-plano-agente-de-voz.md](08-plano-agente-de-voz.md) | Plano do agente de voz para pessoas cegas (Code Mode, ADR-0023) |
| [adr/](adr/) | Architecture Decision Records (0001–0021) |
| [referencias.md](referencias.md) | Todas as fontes consultadas, com links |

## Decisões em uma linha

1. **Web Next.js + shadcn, Mobile Expo, domínio compartilhado** ([ADR-0015](adr/0015-nextjs-web-expo-mobile.md), substitui a [ADR-0001](adr/0001-expo-router-universal.md))
2. **Monorepo** com pnpm workspaces + Turborepo ([ADR-0002](adr/0002-monorepo.md))
3. **Clean Architecture** em pacotes: `domain`, `application`, `infrastructure`, `ui` ([ADR-0003](adr/0003-clean-architecture.md))
4. **Backend próprio:** API NestJS + PostgreSQL, isolada atrás de adaptadores no front ([ADR-0018](adr/0018-backend-nestjs-postgresql.md), substitui a [ADR-0004](adr/0004-supabase-baas.md))
5. **Duas personas, um app:** grupos de rotas, aparelho pareado pelo responsável, PIN do adulto ([ADR-0005](adr/0005-personas-e-sessao-crianca.md))
6. **Pontos como extrato (ledger)** e operações sensíveis em funções atômicas no banco ([ADR-0006](adr/0006-pontos-ledger-rpc.md))
7. **Estado:** TanStack Query para dados do servidor, Zustand para dados locais ([ADR-0007](adr/0007-estado.md))
8. **Preferências viram design tokens** (acessibilidade) ([ADR-0008](adr/0008-preferencias-motor-de-tema.md))
9. **Modo simples e baixo estímulo** como variações de layout e portas de movimento/som ([ADR-0009](adr/0009-modo-simples-baixo-estimulo.md))
10. **Gamificação não punitiva**, com recompensa ligada a habilidade ([ADR-0010](adr/0010-gamificacao-nao-punitiva.md))
11. **Linha do tempo unificada** e escola como porta (`SchoolCalendarProvider`) ([ADR-0011](adr/0011-timeline-e-agenda-escolar.md))
12. **Notificações por porta** e resumo diário ([ADR-0012](adr/0012-notificacoes.md))
13. **Sem microfrontends:** módulos por feature + eventos de domínio ([ADR-0013](adr/0013-modulos-sem-microfrontend.md))
14. **Testes e CI/CD** ([ADR-0014](adr/0014-testes-e-ci-cd.md))
15. **Design System "Caderno"**, tokens em `@app/tokens` e ícones Lucide ([ADR-0016](adr/0016-design-system-caderno.md))
16. **Front e back em repositórios separados**: `autonominhos-front` e `autonominhos-back` ([ADR-0017](adr/0017-repositorios-front-e-back.md))
17. **Backend em NestJS + PostgreSQL** no `autonominhos-back`, contrato por OpenAPI ([ADR-0018](adr/0018-backend-nestjs-postgresql.md))
18. **Convenções da API** (rotas, erro único, paginação, datas, idempotência) e tipos gerados em `@app/api` ([ADR-0019](adr/0019-convencoes-da-api.md))
19. **Modelo de dados:** família em toda tabela, fuso da família, ocorrências sob demanda ([ADR-0020](adr/0020-modelo-de-dados.md))
20. **Login devolve só tokens** (JWT com o id e o papel); dados do usuário em `GET /auth/me` ([ADR-0021](adr/0021-login-tokens-e-user-info.md))
