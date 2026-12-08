# ADR-0007 — Estado: TanStack Query + Zustand

- **Status:** Aceita
- **Requisitos:** P01, P02, T11, D5

## Decisão
| Tipo de estado | Ferramenta | Exemplos |
|---|---|---|
| Dados do servidor | **TanStack Query** | Ocorrências, fila, extrato, agenda |
| Dados locais do aparelho | **Zustand** persistido (MMKV no celular, localStorage na Web) | Sessão, criança ativa, cache de preferências, modo foco |

- **Atualização otimista** nas ações da criança e dos pais (feedback instantâneo, T11), com rollback e mensagem clara se a ação falhar.
- O **Realtime** do Supabase não escreve no cache diretamente: ele **invalida** as queries afetadas (uma fonte de verdade).
- Os hooks ficam em `features/*` e chamam **casos de uso**, nunca o Supabase.

## Consequências
- ✅ O grupo já domina TanStack Query (Fase 4).
- ✅ Dois responsáveis veem a mesma fila em segundos (D5).
