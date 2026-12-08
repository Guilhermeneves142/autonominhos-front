# ADR-0004 — Supabase como Backend-as-a-Service

- **Status:** Substituída pela [ADR-0018](0018-backend-nestjs-postgresql.md)
- **Requisitos:** P02, P05, P08, D5; indiretamente todos

## Contexto
O curso é de Front-end e a avaliação recai sobre front, arquitetura, acessibilidade e
testes. O app precisa de autenticação, convite entre responsáveis, dados em tempo real,
upload de foto, agendamento e isolamento entre famílias.

## Opções avaliadas
| Necessidade | Supabase | NestJS próprio |
|---|---|---|
| Login com e-mail e senha | Auth pronto | Passport, JWT, refresh, recuperação de senha |
| Convite entre responsáveis | Convite do Auth + tabela | Envio de e-mail, tokens |
| Dois pais vendo a mesma fila | Realtime | Gateway WebSocket |
| Foto como evidência | Storage | S3 + upload |
| Isolamento por família | RLS no Postgres | Guards em cada consulta |
| Resumo diário | pg_cron + Edge Function | Agendador + fila + hospedagem |

## Decisão
**Supabase**, acessado **somente** pelo pacote `infrastructure`, atrás de portas.
- RLS em todas as tabelas, por `family_id`.
- Operações que mexem em pontos ou em aprovação são **funções no banco (RPC)** ([ADR-0006](0006-pontos-ledger-rpc.md)).
- Tipos gerados com `supabase gen types` no CI.

## Consequências
- ✅ O tempo vai para o produto.
- ✅ Frase para o vídeo: "o backend é um detalhe de infraestrutura; trocar por NestJS é um novo adaptador".
- ⚠️ A regra crítica não pode morar só no cliente. Mitigação: RPC + RLS.
- ⚠️ Dependência de fornecedor. Mitigação: portas + Postgres padrão (as migrações são SQL portável).
- 🔁 NestJS fica como "fase 2" opcional, caso o grupo queira mostrar backend.
