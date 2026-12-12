# ADR-0022 — Código em inglês; só o texto da interface em pt-BR

- **Status:** Aceita
- **Data:** 2026-12-12
- **Revê:** a escolha de rotas e enums em pt-BR da [ADR-0019](0019-convencoes-da-api.md)

## Contexto

O código misturava português e inglês: rotas (`/criancas`), valores de enum (`em_andamento`), códigos de erro
(`NAO_ENCONTRADO`), nomes de pastas e de arquivos, comentários. Com quatro pessoas no time, isso gerava dúvida
("é `tarefa` ou `task`?") e deixava o contrato da API esquisito para quem lê.

## Decisão

- **Em inglês:** nomes (variáveis, funções, tipos, arquivos, pastas), rotas e pastas de rota, campos JSON, valores de
  enum, códigos de erro, ações de auditoria, ids do OpenAPI, nomes de teste e comentários.
- **Em pt-BR:** tudo que o usuário lê (textos da tela, mensagens de erro e de validação da API, resumos do histórico),
  os dados de exemplo (seed e mocks) e a documentação em prosa (`docs/`, ADRs, READMEs, `CLAUDE.md`).
- Valores de enum, por exemplo: `scheduled`, `in_progress`, `submitted`, `try_again`, `completed`, `missed`;
  `guardian` / `child`; `morning` / `afternoon` / `evening`; `photo` / `guardian` / `auto`.
- Rotas: `/auth/{sign-up,sign-in,refresh,sign-out,me}`, `/family`, `/children`, `/tasks`, `/choice-groups`,
  `/occurrences/:id/{start,pause,resume,finish,try-again}`.
- Rotas do app (Web e Expo): `/parents/*` (área dos responsáveis), `/child/*` (área da criança), `/profiles`, `/sign-up`.
- Migrations já aplicadas não mudam (o checksum importa); uma migration nova renomeou os valores dos enums no banco
  (`ALTER TYPE ... RENAME VALUE`, sem perder dados).

## Consequências

- ✅ Um só idioma no código e no contrato; o front e o back usam os mesmos nomes.
- ⚠️ Quebra de contrato (API 0.4.0): quem tem banco local roda `pnpm db:deploy` no back e `pnpm --filter @app/api gen` no front.
- ⚠️ O estado salvo no navegador do protótipo mudou de formato (chave `autonominhos-prototype-v4`): dados antigos são descartados.
- A tradução dos textos da interface (i18n) fica fora de escopo; se um dia houver, os textos já estão isolados.
