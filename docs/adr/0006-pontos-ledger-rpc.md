# ADR-0006 — Pontos como extrato (ledger) e operações atômicas no banco

- **Status:** Aceita
- **Requisitos:** P02, P03, P05, C06; regras R1–R4 do [domínio](../05-dominio.md)

## Contexto
Num BaaS, o cliente fala direto com o banco. Se o app calcular e gravar o saldo, uma
criança curiosa (o público vai até 18 anos) consegue burlar. Aprovar em lote não pode
creditar em dobro, e dois responsáveis podem aprovar ao mesmo tempo.

## Decisão
- `point_entries` é um **extrato imutável** (só inserção). O saldo é uma **view** (`sum(amount)`).
- `ref_id` é **único**: uma ocorrência gera no máximo um crédito.
- Operações sensíveis são **funções Postgres** (`security definer`) chamadas por RPC:
  `submit_task`, `approve_tasks(ids[])`, `redeem_reward`, `request_help`.
  Cada uma valida o papel, a família, a transição de estado e o saldo, **numa transação**.
- Toda aprovação grava `guardian_id` em `approvals` (histórico, P05).

## Consequências
- ✅ Auditoria completa e reprodutível: o extrato conta a história.
- ✅ Aprovar em lote é seguro contra cliques duplos e contra dois pais aprovando juntos.
- ⚠️ Parte da regra fica duplicada: no `domain` (feedback imediato) e na RPC (garantia). Testes de integração cobrem as duas.
