# ADR-0013 — Módulos por feature, sem microfrontends

- **Status:** Aceita
- **Requisitos:** T01, T02

## Contexto
O briefing pede "separação clara entre módulos (painel, tarefas, perfil, configurações)"
e "comunicação entre microapps, **caso utilize**". Na Fase 4 usamos microfrontends na Web.

## Decisão
**Não usar microfrontends.** Usamos módulos em `features/` com fronteiras explícitas:
- Cada módulo expõe só o seu `index.ts`; o lint proíbe importar o interior de outro módulo.
- A comunicação acontece **por casos de uso e eventos de domínio** (`TaskApproved` → progresso, extrato, notificação), não por chamadas diretas entre telas.

## Por quê
- Module Federation não funciona de forma madura em React Native; quebraria a decisão de um código só ([ADR-0001](0001-expo-router-universal.md)).
- Um time, um produto e um deploy: microfrontends trariam custo de integração sem benefício organizacional.

## Consequências
- ✅ T01 atendido com fronteiras verificadas no CI.
- ✅ T02 respondido com justificativa (o briefing torna opcional).
