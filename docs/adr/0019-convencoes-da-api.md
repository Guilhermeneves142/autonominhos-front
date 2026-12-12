# ADR-0019 — Convenções da API e contrato tipado com o front

- **Status:** Aceita
- **Complementa:** [ADR-0018](0018-backend-nestjs-postgresql.md) (backend NestJS + PostgreSQL). Onde a 0018 diz "`ValidationPipe` com DTOs", leia Zod + `StandardSchemaValidationPipe`.
- **Requisitos:** P02, P05, C01–C07; indiretamente todos (quatro devs escrevendo módulos em paralelo)

## Contexto
Quatro pessoas vão escrever, ao mesmo tempo, módulos diferentes do `autonominhos-back`
(convite e pareamento; tarefas; aprovações, pontos e trocas; escola e notificações), e o front
vai consumir a API pelos tipos gerados do OpenAPI. Sem um padrão fechado, cada módulo sairia com
rota, erro, paginação e data de um jeito, e o front teria que tratar cada um.

## Decisão

### Rotas
- Caminho em **inglês, plural, kebab-case**: `/children`, `/tasks`, `/choice-groups`, `/occurrences` (revisto pela [ADR-0022](0022-codigo-em-ingles.md): antes era pt-BR).
- **Campos** de JSON e de query em **inglês camelCase**, com os nomes do `@app/domain` (`grade`, `order`, `childIds`);
  **valores de enum** em inglês, iguais aos do domain (`scheduled`, `guardian`).
- Aninhamento de **um nível**, só para leitura por criança: `/children/:childId/agenda`, `/children/:childId/ledger`.
  Recurso com id próprio fica na raiz (`/occurrences/:id`).
- **Ação** é `POST /<recurso>/:id/<verbo>` com 200: `/occurrences/:id/start`, `/finish`, `/try-again`.
  Ação em lote no recurso da ação: `POST /approvals { occurrenceIds, decision }`.
- `DELETE` de recurso com histórico **arquiva** (ver [ADR-0020](0020-modelo-de-dados.md)) e responde 204.
- Sem versão na URL (sem `/v1`): o contrato tem `info.version` (semver) e o `openapi.json` versionado no repositório.

### Respostas
- Recurso devolvido **direto**, sem envelope. **Toda lista** é `{ items }`; lista que cresce sem limite é paginada:
  `{ items, nextCursor }`, com `?cursor=&limit=` (padrão 20, máximo 100). O cursor é o id do último item
  (uuid v7, que cresce com o tempo), `nextCursor: null` no fim.
- **Nunca** a linha do banco: cada módulo tem schema Zod de saída + mapper (`toXResponse`).
- **Datas:** instante em ISO 8601 UTC com `Z`; dia civil `YYYY-MM-DD` **no fuso da família**; horário local `HH:MM`.

### Erros
Um formato só, para qualquer erro (validação, guard, banco, regra):

```json
{ "statusCode": 409, "code": "TRANSICAO_INVALIDA", "message": "Essa tarefa já foi enviada.", "details": [] }
```

- `code` vem de uma **lista fechada** (`src/common/errors/error-codes.ts`), publicada como enum no OpenAPI:
  o front faz `switch` tipado. `message` é pt-BR, gentil, pronta para mostrar. `details` só em validação (`[{ path, message }]`).
- Status: **400** fora do schema · **401** sem login · **403** papel errado (token de criança em rota de responsável) ·
  **404** não existe **ou é de outra família** (a API não diferencia) · **409** conflito com o estado atual
  (transição inválida, unicidade) · **422** regra de negócio com entrada válida (saldo insuficiente, bloco já escolhido,
  id de outra família no corpo) · 500 genérico, sem vazar detalhe.
- Erros do Prisma são traduzidos num lugar só: P2002 → 409 `JA_EXISTE`, P2025 → 404, P2003 → 422 `REFERENCIA_INVALIDA`.

### Idempotência
- **Transição repetida** (duplo toque, reenvio sem rede) responde **200 sem efeito**; só a transição que não existe é 409.
- Aprovar em lote ignora o que já foi decidido e devolve o que processou; nunca credita em dobro (`refId` único no extrato).
- Ação **sem identidade natural** (trocar pontos, dar bônus) exige o header **`Idempotency-Key`** (uuid gerado pelo app),
  usado como id do registro: repetir a chave devolve o resultado da primeira vez.

### Sessão e papéis
- O token diz o papel: `guardian` ou `child` (aparelho pareado, [ADR-0005](0005-personas-e-sessao-crianca.md)).
  Sem `@Roles(...)`, a rota é só de responsável; a criança só alcança o que for liberado de propósito, e só as linhas dela.
- Revogar o pareamento derruba a sessão da criança na requisição seguinte.

### Peças compartilhadas (ninguém reinventa)
`src/common` no back: `AppError` e filtro global, `@ApiRoute` (documentação padrão de cada rota), `familyScope` /
`childScope`, paginação, schemas de data/hora/uuid, `Clock` + `familyToday`, `Tx` + `lockChild`, `recordAudit`,
`@IdempotencyKey()`. O extrato só é gravado pelo `LedgerService`. O módulo `tarefas` é o **gabarito**; módulo novo nasce de
`pnpm new:module` e segue o `docs/checklist-modulo.md` do back.

### Contrato com o front
1. O back gera `openapi.json` (`pnpm openapi`), versionado; o CI falha se estiver desatualizado.
2. O front gera os tipos em `packages/api` (`pnpm --filter @app/api gen`, `openapi-typescript`) e usa o cliente
   `openapi-fetch` dentro dos adaptadores ([ADR-0003](0003-clean-architecture.md)). O `schema.d.ts` gerado é versionado.
3. `packages/api/src/domain-compat.ts` garante, no typecheck, que os enums do contrato são iguais aos do `@app/domain`.

## Consequências
- ✅ Os módulos saem iguais: mesma rota, mesmo erro, mesma lista, mesmo teste de isolamento.
- ✅ O front trata erro uma vez (`code` + `message`) e recebe tudo tipado, da rota ao componente.
- ✅ Duplo toque e rede instável não duplicam pontos nem trocas.
- ⚠️ Mudança de contrato vira dois commits (back gera `openapi.json`, front gera `schema.d.ts`); a quebra aparece no typecheck do front.
- ⚠️ Código de erro novo exige mexer na lista central: é de propósito (o front precisa saber).
