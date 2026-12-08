# ADR-0002 — Monorepo com pnpm workspaces + Turborepo

- **Status:** Aceita
- **Requisitos:** T01, T05, T14, E01

## Contexto
Queremos pacotes separados por camada ([ADR-0003](0003-clean-architecture.md)), consumidos
pelo app, com builds e testes rápidos no CI.

## Decisão
- **pnpm workspaces** para os pacotes `domain`, `application`, `infrastructure`, `ui`, `config` e para o app `apps/mobile-web`.
- **Turborepo** para orquestrar `lint`, `typecheck`, `test` e `build` com cache (só roda o que mudou).
- Um repositório público só (o briefing permite separar, mas não exige).

## Consequências
- ✅ Um PR muda domínio e tela juntos, com rastreabilidade.
- ✅ O CI fica rápido com o cache do Turborepo.
- ⚠️ O Metro (bundler do Expo) precisa de configuração para monorepo (`node-linker=hoisted` ou `watchFolders`), seguindo o guia oficial do Expo.
