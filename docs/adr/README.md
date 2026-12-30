# Architecture Decision Records

Formato de Michael Nygard (contexto, decisão, consequências). Uma ADR aceita não é
editada: se a decisão mudar, cria-se uma nova ADR que **substitui** a anterior.

| # | Decisão | Status |
|---|---|---|
| [0001](0001-expo-router-universal.md) | App universal com Expo Router (Web + iOS + Android) | Substituída pela 0015 |
| [0002](0002-monorepo.md) | Monorepo com pnpm workspaces + Turborepo | Aceita (item "um repositório só" substituído pela 0017) |
| [0003](0003-clean-architecture.md) | Clean Architecture em pacotes | Aceita |
| [0004](0004-supabase-baas.md) | Supabase como BaaS, atrás de adaptadores | Substituída pela 0018 |
| [0005](0005-personas-e-sessao-crianca.md) | Duas personas num app; sessão da criança | Aceita |
| [0006](0006-pontos-ledger-rpc.md) | Pontos como extrato + RPC atômicas | Aceita (RPC viram transações na API, pela 0018) |
| [0007](0007-estado.md) | TanStack Query + Zustand | Aceita |
| [0008](0008-preferencias-motor-de-tema.md) | Preferências como motor de tema | Aceita |
| [0009](0009-modo-simples-baixo-estimulo.md) | Modo simples e baixo estímulo | Aceita |
| [0010](0010-gamificacao-nao-punitiva.md) | Gamificação não punitiva ligada a habilidade | Aceita |
| [0011](0011-timeline-e-agenda-escolar.md) | Linha do tempo unificada + agenda escolar como porta | Aceita |
| [0012](0012-notificacoes.md) | Notificações por porta + resumo diário | Aceita |
| [0013](0013-modulos-sem-microfrontend.md) | Módulos por feature, sem microfrontends | Aceita |
| [0014](0014-testes-e-ci-cd.md) | Estratégia de testes e CI/CD | Aceita |
| [0015](0015-nextjs-web-expo-mobile.md) | Next.js na Web + Expo no Mobile, domínio compartilhado | Aceita |
| [0016](0016-design-system-caderno.md) | Design System "Caderno" + tokens compartilhados + ícones Lucide | Aceita |
| [0017](0017-repositorios-front-e-back.md) | Front e back em repositórios separados | Aceita (conteúdo do back e contrato atualizados pela 0018) |
| [0018](0018-backend-nestjs-postgresql.md) | Backend próprio em NestJS + PostgreSQL | Aceita |
| [0019](0019-convencoes-da-api.md) | Convenções da API e contrato tipado com o front | Aceita |
| [0020](0020-modelo-de-dados.md) | Modelo de dados: família em toda tabela, fuso, ocorrências sob demanda | Aceita |
| [0021](0021-login-tokens-e-user-info.md) | Login devolve só tokens; dados do usuário em `GET /auth/me` | Aceita |
| [0022](0022-codigo-em-ingles.md) | Código em inglês; só o texto da interface em pt-BR | Aceita |
| [0023](0023-agente-de-voz-code-mode.md) | Agente de voz autônomo em Code Mode (acessibilidade para cegos) | Proposta |
| [0024](0024-plano-de-estudo-e-mudancas-da-escola.md) | Plano de estudo ligado à prova; escola remarca e cancela | Aceita |
| [0025](0025-convite-e-pareamento.md) | Convite por link e pareamento por código | Aceita |
| [0026](0026-xp-e-conquistas-calculados.md) | Pontos gastam, XP não: progresso calculado do histórico | Aceita |
