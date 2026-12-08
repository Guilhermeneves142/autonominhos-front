# ADR-0003 — Clean Architecture em pacotes

- **Status:** Aceita
- **Requisitos:** T05, T06, T07, T01

## Contexto
O briefing exige camada de domínio isolada, casos de uso independentes de UI e
adaptadores com interfaces bem definidas.

## Decisão
| Pacote | Responsabilidade | Pode importar |
|---|---|---|
| `domain` | Entidades, objetos de valor, máquina de estados, eventos, esquemas Zod | Nada (só Zod) |
| `application` | Casos de uso + **portas** (interfaces) | `domain` |
| `infrastructure` | Adaptadores (Supabase, Expo Notifications, mock da FIAP School, cache local) | `application`, `domain` |
| `ui` | Design system acessível + `createTheme` | Nada de negócio |
| `features/*` | Telas e hooks | `application`, `ui` |
| `apps/mobile-web` | Rotas + **composition root** (injeta os adaptadores nos casos de uso) | tudo |

A regra é garantida por **eslint-plugin-boundaries** (ou `import/no-restricted-paths`) no CI.

## Consequências
- ✅ Os casos de uso são testados com adaptadores em memória, sem Supabase nem React.
- ✅ Trocar o Supabase por uma API NestJS = escrever um novo adaptador.
- ⚠️ Há um pouco mais de "cerimônia" (interfaces, injeção). Aceitável pelo valor didático e de nota.
