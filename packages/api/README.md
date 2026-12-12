# @app/api — cliente tipado da API

Tipos e cliente gerados do contrato OpenAPI do [autonominhos-back](https://github.com/Guilhermeneves142/autonominhos-back)
([ADR-0019](../../docs/adr/0019-convencoes-da-api.md)). Nada aqui é escrito à mão, exceto `client.ts`.

## Gerar os tipos

O back grava o contrato em `openapi.json` (`pnpm openapi` lá). Com os dois repositórios lado a lado
(`.../autonominhos-back` e `.../autonominhos-front`):

```bash
pnpm --filter @app/api gen          # lê ../autonominhos-back/openapi.json
pnpm --filter @app/api typecheck    # inclui a trava de enums iguais ao @app/domain
```

Da API rodando: `OPENAPI_URL=http://localhost:3333/docs-json pnpm --filter @app/api gen`.
`gen:check` falha se `src/schema.d.ts` estiver desatualizado (para o CI). **Commite o `schema.d.ts` gerado**:
mudança de contrato aparece no diff e quebra o typecheck de quem usa a rota.

## Usar

```ts
import { createApiClient, type Schemas, type ErrorCode } from '@app/api';

const api = createApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL!,      // Expo: process.env.EXPO_PUBLIC_API_URL
  getAccessToken: () => session.accessToken,
});

const { data, error } = await api.POST('/ocorrencias/{id}/terminar', {
  params: { path: { id } },
  body: { completedSteps: ['s1', 's2'] },
});
if (error) {
  // error: { statusCode, code, message, details? }, `message` já vem em pt-BR para mostrar
  if (error.code === 'TRANSICAO_INVALIDA') recarregar();
} else {
  const ocorrencia: Schemas['Ocorrencia'] = data;
}
```

- **Login em duas chamadas** ([ADR-0021](../../docs/adr/0021-login-tokens-e-user-info.md)): `POST /auth/entrar` devolve só
  os tokens; guarde-os e peça quem é o usuário em `GET /auth/eu`:

  ```ts
  const { data: tokens } = await api.POST('/auth/entrar', { body: { email, password } });
  session.save(tokens);                                   // tokenType, accessToken, expiresIn, refreshToken
  const { data: me } = await api.GET('/auth/eu');         // Schemas['Usuario']: role 'responsavel' | 'crianca'
  ```
- Listas vêm como `{ items }`; paginadas, `{ items, nextCursor }` (passe `query: { cursor: nextCursor }`).
- Datas: instantes em ISO UTC (`...Z`), dias como `YYYY-MM-DD` no fuso da família, horários como `HH:MM`.
- Trocas e bônus pedem `Idempotency-Key`: `newIdempotencyKey()` uma vez por intenção; repita a mesma no retry.
- Com TanStack Query (ADR-0007), chame o cliente dentro do `queryFn`; os tipos seguem até o componente.
- O cliente fica nos **adaptadores** (ADR-0003); as telas falam com as portas.
