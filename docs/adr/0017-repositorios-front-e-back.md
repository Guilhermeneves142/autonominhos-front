# ADR-0017 — Front e back em repositórios separados

- **Status:** Aceita
- **Substitui em parte:** [ADR-0002](0002-monorepo.md) (o item "um repositório só")
- **Requisitos:** E01

## Contexto
A ADR-0002 previa um único repositório com os apps, os pacotes e a pasta `supabase/`.
O grupo criou dois repositórios no GitHub: `autonominhos-front` e `autonominhos-back`.

## Decisão
- **`autonominhos-front`** (este repositório): o monorepo pnpm + Turborepo com `apps/web`, `apps/mobile`, `packages/*` e a documentação do projeto (`docs/`).
- **`autonominhos-back`**: o backend Supabase ([ADR-0004](0004-supabase-baas.md)). Guarda migrations SQL, políticas RLS, funções RPC, Edge Functions e seeds.
- O contrato entre os dois são os **tipos gerados** do banco (`supabase gen types`). Eles entram no front pelo pacote de infraestrutura quando a integração começar.

## Consequências
- ✅ Permissões, CI e histórico separados: quem mexe no banco não precisa do toolchain do front.
- ✅ O monorepo do front continua valendo para web, mobile e pacotes compartilhados (o resto da ADR-0002 segue aceito).
- ⚠️ Uma mudança de esquema vira dois PRs (back + front). Mitigação: tipos gerados versionados e a ordem "migra o back, depois o front".
- ⚠️ As ADRs ficam neste repositório; o README do back aponta para elas.
