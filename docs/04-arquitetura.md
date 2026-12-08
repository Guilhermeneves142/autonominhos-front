# 04 — Arquitetura

> **Atualização ([ADR-0018](adr/0018-backend-nestjs-postgresql.md)):** o backend passou a ser uma API própria em NestJS + PostgreSQL. Onde este documento fala em Supabase, RLS, RPC ou Edge Functions, leia: API NestJS, guard por `family_id` e transação no serviço.

## Visão geral

```mermaid
flowchart TB
  subgraph apps["apps/"]
    APP["mobile-web (Expo Router)\niOS · Android · Web"]
  end
  subgraph features["features/ (módulos)"]
    F1[painel] --- F2[tarefas] --- F3[perfil] --- F4[configuracoes] --- F5[loja] --- F6[agenda]
  end
  subgraph packages["packages/"]
    UI["ui\n(design system acessível + tokens)"]
    APPL["application\n(casos de uso + portas)"]
    DOM["domain\n(entidades, regras, eventos)\nTypeScript puro"]
    INFRA["infrastructure\n(adaptadores)"]
  end
  SUPA[("Supabase\nAuth · Postgres+RLS · Realtime\nStorage · Edge Functions · pg_cron")]
  APP --> features
  features --> UI
  features --> APPL
  APPL --> DOM
  INFRA -. implementa portas .-> APPL
  INFRA --> SUPA
  APP -. injeta adaptadores .-> INFRA
```

**Regra de dependência:** as setas apontam sempre para dentro. O `domain` não importa
nada; o `application` importa só o `domain`; as telas nunca falam com o Supabase
diretamente; o `infrastructure` é o único pacote que conhece o Supabase.

## Estrutura do monorepo

```
hackathon-fase5/
├── apps/
│   └── mobile-web/                 # Expo Router (iOS, Android, Web)
│       ├── app/
│       │   ├── _layout.tsx         # providers + redirecionamento por sessão
│       │   ├── (auth)/             # login, cadastro, convite, parear aparelho
│       │   ├── (guardian)/         # área dos pais
│       │   │   ├── painel/         # P01
│       │   │   ├── aprovacoes/     # P02
│       │   │   ├── tarefas/        # P03
│       │   │   ├── recompensas/    # P04
│       │   │   ├── familia/        # P05, P06
│       │   │   ├── agenda/         # P07
│       │   │   └── preferencias/   # A01–A05
│       │   └── (child)/            # área da criança
│       │       ├── meu-dia/        # C01
│       │       ├── tarefa/[id]/    # C02, C03, C04, C07
│       │       ├── progresso/      # C05
│       │       └── loja/           # C06
│       └── src/composition-root.ts # monta adaptadores → casos de uso
├── features/                       # telas e hooks por módulo (T01)
├── packages/
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   ├── ui/
│   └── config/                     # eslint, tsconfig, jest compartilhados
├── supabase/
│   ├── migrations/                 # esquema, RLS, funções RPC
│   └── functions/                  # edge functions (resumo diário, push)
├── docs/                           # esta documentação
└── .github/workflows/              # CI/CD
```

## Camadas

| Pacote | Contém | Não pode |
|---|---|---|
| `domain` | Entidades (`Task`, `Child`, `Guardian`, `Family`, `Reward`, `Skill`, `PointEntry`, `HelpRequest`, `SchoolEvent`), objetos de valor (`Points`, `Recurrence`, `ConfirmationLevel`), máquina de estados da tarefa, eventos de domínio, esquemas Zod | Importar React, Expo, Supabase ou qualquer I/O |
| `application` | Casos de uso (`submitTask`, `approveTasks`, `redeemReward`, `requestHelp`, `getTimeline`…) e **portas** (`TaskRepository`, `PointLedger`, `NotificationService`, `SchoolCalendarProvider`, `MotionService`, `SoundService`, `Clock`) | Conhecer a interface ou o Supabase |
| `infrastructure` | Adaptadores: `Supabase*Repository`, `ExpoNotificationService`, `InAppNotificationService`, `ManualSchoolCalendar`, `FiapSchoolMockAdapter`, `LocalPreferenceCache` | Conter regra de negócio |
| `ui` | Design system: `Button`, `Card`, `TimelineItem`, `VisualTimer`, `StepList`, `ChoiceCards`… + `createTheme(preferences)` | Chamar casos de uso |
| `tokens` (`@app/tokens`, já existe) | Cores, fontes, escala de tipo, raios, sombra, espaço e movimento do DS "Caderno"; gera o CSS da Web e alimenta o tema do celular ([ADR-0016](adr/0016-design-system-caderno.md), [07-design-system.md](07-design-system.md)) | Conter componentes ou depender de React |
| `features/*` | Telas e hooks (`useApproveTasks` = TanStack Query + caso de uso) | Importar o interior de outra feature |

## Fluxo de uma ação (exemplo: a criança termina uma tarefa)

```mermaid
sequenceDiagram
  participant C as Criança (tela Tarefa guiada)
  participant H as useSubmitTask (TanStack Query)
  participant UC as submitTask (application)
  participant D as Task (domain)
  participant R as SupabaseTaskRepository
  participant DB as Postgres (RPC submit_task + RLS)
  participant RT as Realtime
  participant P as Pais (fila de aprovação)
  C->>H: toca "Terminei"
  H->>H: atualização otimista (feedback na hora, T11)
  H->>UC: execute(taskId, childId, evidence?)
  UC->>D: task.submit() — valida a transição de estado
  UC->>R: save(task)
  R->>DB: rpc('submit_task')
  DB-->>RT: mudança na tabela task_instances
  RT-->>P: a fila de aprovação atualiza ao vivo (D5)
```

## Sessões e personas

Veja [ADR-0005](adr/0005-personas-e-sessao-crianca.md). Resumo:

| Sessão | Como entra | O que vê |
|---|---|---|
| Responsável | E-mail + senha (Supabase Auth) | `(guardian)`; pode trocar para o modo criança no mesmo aparelho |
| Criança num aparelho compartilhado | O responsável logado escolhe o perfil (estilo Netflix) | `(child)`; para sair, precisa do PIN do adulto |
| Criança no próprio aparelho | **Pareamento**: o responsável gera um código/QR, e o aparelho da criança recebe uma sessão restrita àquele perfil | Só `(child)` daquele filho |

## Mapa de módulos do briefing (T01)

| Módulo pedido no PDF | Onde fica |
|---|---|
| painel | `features/painel` (P01, P02) |
| tarefas | `features/tarefas` (P03, C01–C04, C07) |
| perfil | `features/perfil` (P05, P06, C05) |
| configurações | `features/configuracoes` (A01–A05) |
| (extra) loja | `features/loja` (P04, C06) |
| (extra) agenda | `features/agenda` (P07) |

## Tecnologias

| Área | Escolha |
|---|---|
| App | Expo SDK (última estável), Expo Router, React Native, react-native-web |
| Linguagem | TypeScript estrito |
| Estado | TanStack Query + Zustand (persistido com MMKV/AsyncStorage) |
| Formulários | react-hook-form + Zod (esquemas no `domain`) |
| Animação | Reanimated (`useReducedMotion`) |
| Notificações | expo-notifications (celular); caixa de entrada no app (Web) |
| Backend | Supabase (Auth, Postgres + RLS, Realtime, Storage, Edge Functions, pg_cron) |
| Monorepo | pnpm workspaces + Turborepo |
| Testes | Jest, React Native Testing Library, Playwright + axe-core, Maestro (opcional) |
| CI/CD | GitHub Actions, EAS Build/Update, Vercel (Web) |
