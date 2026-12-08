# ADR-0008 — Preferências como motor de tema (design tokens)

- **Status:** Aceita
- **Requisitos:** A01, A02, A03, T09, T10, T11

## Contexto
As preferências de acessibilidade costumam ser implementadas como "telas de configuração"
espalhadas pelo código com `if`. Isso falha em escala e não é testável.

## Decisão
As preferências são **entrada de uma função pura** do pacote `ui`:

```ts
createTheme(prefs: Preferences, system: { fontScale: number; colorScheme; reduceMotion }) => Theme
```

| Preferência | Tokens afetados |
|---|---|
| Fonte (4 níveis) | `fontSize.*` = base × fator do nível (1.0 / 1.15 / 1.3 / 1.5) × `fontScale` do sistema |
| Contraste / tema | 4 paletas: claro, escuro, claro alto contraste, escuro alto contraste |
| Leitura facilitada | `fontFamily` (Atkinson Hyperlegible / Lexend / OpenDyslexic) **+** `letterSpacing`, `wordSpacing`, `lineHeight` |
| Faixa etária | Raio, ilustração, tom (6–9, 10–13, 14–18) |
| Sempre | Alvo mínimo de 48 dp (64 dp na área da criança) |

- **Preferências por criança** (`child_preferences`) e por responsável, salvas no Supabase e **em cache local** para a primeira tela já abrir com o tema certo.
- **Teste automatizado de contraste:** cada par texto/fundo de cada paleta precisa passar 4,5:1 (padrão) ou 7:1 (alto contraste).

## Consequências
- ✅ Acessibilidade vira propriedade do sistema, não de cada tela.
- ✅ Antes/depois fácil de mostrar no vídeo.
- ⚠️ Os componentes **só** podem usar tokens (lint proibindo cores e tamanhos fixos).
