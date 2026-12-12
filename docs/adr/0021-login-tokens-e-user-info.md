# ADR-0021 — Login devolve só tokens; dados do usuário em `GET /auth/me`

- **Status:** Aceita
- **Complementa:** [ADR-0019](0019-convencoes-da-api.md) (seção "Sessão e papéis") e [ADR-0005](0005-personas-e-sessao-crianca.md)
- **Requisitos:** P05, segurança da sessão

## Contexto
O login do `autonominhos-back` devolvia `{ user, tokens }`. O grupo quer o padrão usado com JWT e OAuth 2.0/OpenID Connect:
a autenticação entrega só credenciais, e quem é o usuário vem de um endpoint próprio (o "user info").

## Decisão
- `POST /auth/sign-up`, `POST /auth/sign-in` e `POST /auth/refresh` devolvem **só os tokens**:
  `{ tokenType: "Bearer", accessToken, expiresIn, refreshToken }` (camelCase, como o resto da API).
- O **JWT de acesso** (15 min) leva só o **identificador** (`sub` = id do responsável ou da criança) e o **papel**
  (`role`; no aparelho da criança, também `pairingId`). Sem nome, e-mail ou família: o JWT é só codificado, não cifrado.
- **`GET /auth/me`** é o user info: com o token, devolve `Usuario` (responsável ou criança). O app chama logo depois de
  entrar, cadastrar, parear ou abrir com sessão salva.
- O pareamento do aparelho da criança segue a mesma forma (tokens, depois `GET /auth/me`).
- Não é um servidor OAuth 2.0 (sem `/oauth/token` nem `grant_type`). "Entrar com Google" (OIDC) pode entrar depois
  sem mudar essa forma: termina nos mesmos tokens.

## Consequências
- ✅ Dado pessoal fora do token (que fica em armazenamento do aparelho e em logs de proxy).
- ✅ Dados do usuário sempre atuais: mudar nome ou família não exige token novo.
- ⚠️ Uma requisição a mais ao entrar. Mitigação: TanStack Query guarda `GET /auth/me` em cache ([ADR-0007](0007-estado.md)).
