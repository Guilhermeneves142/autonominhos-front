# ADR-0014 — Estratégia de testes e CI/CD

- **Status:** Aceita
- **Requisitos:** T14, T09–T13, E01

## Pirâmide de testes
| Nível | Ferramenta | Alvo | Meta |
|---|---|---|---|
| Unitário | Jest | `domain` e `application` (máquina de estados, regras R1–R10, `createTheme`, contraste das paletas) | ≥ 90% de cobertura nesses pacotes |
| Componente | React Native Testing Library | Telas e componentes, **buscando por papel/rótulo de acessibilidade** (testa a11y ao mesmo tempo) | Fluxos principais |
| Integração | Supabase local (CLI) + Jest | RPCs e RLS (outra família não lê; aprovar em lote credita uma vez só) | Todas as RPCs |
| E2E Web | Playwright + **axe-core** | Fluxos dos pais e da criança; zero violações de a11y sérias | Fluxos críticos |
| E2E Mobile | Maestro (opcional) | Tarefa guiada no celular | Se houver tempo |

## CI/CD (GitHub Actions)
1. **A cada PR:** instalar (pnpm, com cache) → `turbo lint typecheck test` → testes de integração com Supabase local → Playwright + axe na build Web → **preview da Web na Vercel**.
2. **Na main:** migrações aplicadas no Supabase → deploy da Web (Vercel) → **EAS Update** (atualização OTA do app) e EAS Build quando o nativo mudar.
3. Tipos do Supabase regenerados e verificados (falha se estiverem desatualizados).
4. Proteção de branch: PR com CI verde e uma revisão.

## Boas práticas
- Conventional Commits, PRs pequenos, ADR para cada decisão nova.
- `.env` nunca versionado; `.env.example` documentado (o briefing também alerta sobre `.env`).
- Repositório **público** checado antes da entrega (E01).
