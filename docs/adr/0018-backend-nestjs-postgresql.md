# ADR-0018 — Backend próprio em NestJS + PostgreSQL

- **Status:** Aceita
- **Substitui:** [ADR-0004](0004-supabase-baas.md) (Supabase como BaaS)
- **Substitui em parte:** [ADR-0017](0017-repositorios-front-e-back.md) (o que vai no `autonominhos-back` e o contrato entre os repositórios) e [ADR-0006](0006-pontos-ledger-rpc.md) (onde as operações atômicas rodam)
- **Requisitos:** P02, P05, P08, D5; indiretamente todos

## Contexto
A ADR-0004 escolheu o Supabase para poupar tempo e deixou o NestJS como "fase 2".
O grupo decidiu ter um **backend próprio** desde já: mostra arquitetura de servidor,
deixa a regra crítica num lugar só e evita depender de um fornecedor de BaaS.
O banco precisa ser simples de rodar (local e em nuvem), relacional e confiável.

## Decisão
**API em NestJS (versão atual) + PostgreSQL**, no repositório `autonominhos-back`.

| Necessidade | Como fica |
|---|---|
| Banco | PostgreSQL (Docker Compose no desenvolvimento) |
| Acesso a dados e migrations | Prisma (schema versionado, migrations SQL, tipos gerados) |
| Login dos responsáveis | E-mail + senha com hash (argon2) e JWT de acesso + refresh |
| Sessão da criança | Token próprio emitido por um responsável para o aparelho pareado ([ADR-0005](0005-personas-e-sessao-crianca.md)) |
| Isolamento por família | Guard que resolve o `familyId` do token + repositórios que **sempre** filtram por `family_id` |
| Pontos e aprovação | Serviços com transação no banco (`$transaction`, bloqueio da linha do saldo) no lugar das RPC ([ADR-0006](0006-pontos-ledger-rpc.md) segue valendo para o extrato) |
| Dois pais vendo a mesma fila | Gateway WebSocket (ou SSE) do NestJS |
| Resumo diário | `@nestjs/schedule` |
| Validação | `ValidationPipe` com DTOs |
| Contrato com o front | OpenAPI gerado pela API (`@nestjs/swagger`); o front gera os tipos dele a partir desse documento |

No front nada muda de arquitetura: a API entra pelo pacote de infraestrutura, atrás das
portas ([ADR-0003](0003-clean-architecture.md)). Hoje o protótipo continua com estado local
(`packages/store`), até a integração começar.

## Consequências
- ✅ Regra crítica (aprovação, pontos, resgate) mora num lugar só e é testável com testes de integração contra um Postgres real.
- ✅ Sem dependência de fornecedor: Postgres padrão roda em qualquer nuvem ou num contêiner.
- ✅ O contrato (OpenAPI) é explícito e versionado; mudança de API aparece no diff dos tipos do front.
- ⚠️ Mais trabalho que o BaaS: auth, upload de foto e tempo real passam a ser código nosso. Mitigação: começar pelo essencial (auth, tarefas, aprovação, pontos) e deixar foto e tempo real por último.
- ⚠️ O isolamento por família deixa de ser garantido pelo banco (RLS). Mitigação: guard + repositórios com `family_id` obrigatório e testes que tentam ler dados de outra família.
- 🔁 Onde a documentação fala em RLS, RPC, Edge Functions ou Supabase (docs 04 e 05, ADRs antigas), leia "guard + transação na API NestJS".
