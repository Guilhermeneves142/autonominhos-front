# 05 — Modelo de domínio

> **Atualização ([ADR-0018](adr/0018-backend-nestjs-postgresql.md)):** o backend passou a ser uma API própria em NestJS + PostgreSQL. Onde este documento fala em Supabase, RLS, RPC ou Edge Functions, leia: API NestJS, guard por `family_id` e transação no serviço.

## Linguagem do domínio (glossário)

| Termo | Significado |
|---|---|
| **Família** | Agrupa responsáveis e crianças. É a fronteira de segurança (RLS por `family_id`) |
| **Responsável** | Adulto com conta (e-mail/senha). Todos têm as mesmas permissões (P05) |
| **Criança** | Perfil sem e-mail, criado por um responsável. Tem preferências próprias |
| **Modelo de tarefa** | O que os pais cadastram no CRUD (P03): título, ícone, etapas, recorrência, pontos… |
| **Ocorrência** | Uma instância do modelo num dia, para uma criança (ex.: "Arrumar a mochila — terça 19h") |
| **Nível de confirmação** | `auto` · `foto` · `responsável` |
| **Bloco de escolha** | Conjunto de até 3 opções definidas pelos pais; a criança escolhe 1 (C03) |
| **Habilidade** | Competência que as tarefas desenvolvem (autocuidado, organização, estudo…) |
| **Domínio** | Nível de uma habilidade: `descobrindo → praticando → consigo sozinho → ensino os outros` |
| **Extrato** | Registro imutável de ganhos e trocas de pontos (ledger) |
| **Experiência** | Recompensa da loja: algo para fazer em família, com custo em pontos (P04) |
| **Pedido de ajuda** | Aviso da criança ao responsável, nunca punitivo (C07) |
| **Evento escolar** | Prova, entrega ou evento da escola (P07) |

## Entidades

```mermaid
classDiagram
  Family "1" --> "*" Guardian
  Family "1" --> "*" Child
  Family "1" --> "*" TaskTemplate
  Family "1" --> "*" Experience
  Child "1" --> "1" Preferences
  Child "1" --> "*" TaskOccurrence
  Child "1" --> "*" SkillProgress
  Child "1" --> "*" PointEntry
  Child "1" --> "*" SchoolEvent
  TaskTemplate "1" --> "*" Step
  TaskTemplate "*" --> "1" Skill
  TaskTemplate "1" --> "*" TaskOccurrence
  TaskOccurrence "1" --> "*" Approval
  TaskOccurrence "1" --> "*" HelpRequest
  Experience "1" --> "*" Redemption

  class TaskTemplate {
    title
    icon
    category
    steps[]
    weekdays[] (0 = domingo), sem RRULE (ADR-0020)
    period (manha|tarde|noite)
    time
    estimatedMinutes
    confirmationLevel
    points
    skillId
    choiceGroupId?
  }
  class TaskOccurrence {
    date
    status
    orderChosenByChild?
    evidenceUrl?
    startedAt
    submittedAt
  }
  class Approval {
    approvedBy (guardianId)
    approvedAt
    decision (aprovada|tentar_de_novo)
    note?
  }
  class PointEntry {
    amount (+/-)
    reason (tarefa|troca|bonus)
    refId
    createdBy
    createdAt
  }
```

## Máquina de estados da ocorrência

```mermaid
stateDiagram-v2
  [*] --> agendada
  agendada --> em_andamento: criança inicia (Tarefa guiada)
  em_andamento --> pausada: pausa / pede ajuda
  pausada --> em_andamento: retoma
  em_andamento --> concluida: confirmação = auto
  em_andamento --> enviada: confirmação = foto | responsável
  enviada --> concluida: responsável aprova (1 toque ou lote)
  enviada --> tentar_de_novo: responsável devolve com recado
  tentar_de_novo --> em_andamento: criança tenta de novo
  agendada --> nao_realizada: o dia acabou
  concluida --> [*]
  nao_realizada --> [*]
```

**Regras não punitivas:**
- `tentar_de_novo` **não tira pontos** e leva um recado de encorajamento.
- `nao_realizada` **não gera nenhum lançamento** no extrato e não quebra sequência (não existe sequência).
- Pedir ajuda (`pausada`) não altera os pontos.
- Os pontos só entram no extrato ao chegar em `concluida`.

## Regras de negócio (invariantes)

| # | Regra | Onde é garantida |
|---|---|---|
| R1 | Saldo = soma do extrato; nunca é gravado direto | `domain` + view no banco |
| R2 | Uma troca só acontece com saldo suficiente, de forma atômica | RPC `redeem_reward` |
| R3 | Só um responsável da mesma família aprova; toda aprovação grava `approved_by` | RPC `approve_tasks` + RLS |
| R4 | Uma ocorrência só é aprovada uma vez (não credita pontos em dobro) | Máquina de estados + `unique` no extrato (`ref_id`) |
| R5 | A criança só altera ocorrências dela | RLS + `active_child_id` da sessão |
| R6 | Bloco de escolha: exatamente 1 opção escolhida por dia, entre 2 e 3 cadastradas | `domain` |
| R7 | Uma tarefa sem etapas é tratada como uma etapa única | `domain` |
| R8 | O temporizador nunca encerra a tarefa sozinho (WCAG 2.2.1) | `domain` + UI |
| R9 | XP da habilidade = tarefas concluídas ligadas a ela; o domínio sobe por limiares (ex.: 5, 15, 30) | `domain` |
| R10 | Autonomia progressiva: ao atingir "consigo sozinho", sugerir aos pais trocar a confirmação para `auto` | Evento `SkillLevelReached` |

## Eventos de domínio

| Evento | Quem reage |
|---|---|
| `TaskSubmitted` | Fila de aprovação (Realtime), notificação aos pais |
| `TaskApproved` | Extrato (+pontos), habilidade (+XP), celebração na tela da criança |
| `TaskReturned` | Tela da criança mostra o recado e o estado "tentar de novo" |
| `HelpRequested` | Notificação imediata aos responsáveis |
| `RewardRedeemed` | Extrato (−pontos), aviso aos pais para combinar a experiência |
| `SkillLevelReached` | Conquista em "Meu progresso", sugestão de autonomia aos pais |
| `SchoolEventUpcoming` | Entra no resumo diário (P08) e na linha do tempo |

## Esquema do banco

Fonte da verdade: `prisma/schema.prisma` no `autonominhos-back`. Decisões em [ADR-0020](adr/0020-modelo-de-dados.md);
convenções da API em [ADR-0019](adr/0019-convencoes-da-api.md). Toda linha tem `created_at`; as que mudam, `updated_at`.

```
families(id, name, timezone IANA = 'America/Sao_Paulo')
guardians(id, family_id, email unique, password_hash, pin_hash, display_name)
family_invites(id, family_id, email, token_hash, invited_by → guardians, expires_at, accepted_at, revoked_at)
refresh_tokens(...)                                   -- sessão (login)
children(id, family_id, name, avatar, color, birth_year, school_grade)     unique(id, family_id)
child_preferences / guardian_preferences(font_level 1–4, contrast, theme, reading_font,
                  letter_spacing, complexity, reduced_motion, sounds, age_theme)
device_pairings(id, family_id, child_id, code_hash unique, device_name, created_by,
                expires_at, paired_at, revoked_at)
skills(id, family_id null = padrão, name, icon)       -- 5 padrão criadas na migration
choice_groups(id, family_id, title)                   -- R6 "Eu escolho" (até 3 opções)
task_templates(id, family_id, title, icon, category, steps jsonb, weekdays smallint[],
               period, time 'HH:MM', estimated_minutes, confirmation_level, points,
               skill_id, choice_group_id, archived_at)                    unique(id, family_id)
task_assignments(template_id, child_id, family_id)    -- modelo × criança
task_occurrences(id, family_id, template_id, child_id, date, status, completed_steps,
                 chosen_order, evidence_path, started_at, submitted_at, completed_at)
                 unique(template_id, child_id, date)
approvals(id, family_id, occurrence_id, guardian_id, decision, note)      -- imutável
help_requests(id, family_id, occurrence_id, child_id, acknowledged_by, acknowledged_at)
point_entries(id, family_id, child_id, amount ≠ 0, reason, ref_id unique,
              actor_kind (responsavel|crianca|sistema), actor_id, note)   -- imutável (trigger)
experiences(id, family_id, title, icon, description, cost ≥ 0, status, suggested_by_child_id, archived_at)
redemptions(id = Idempotency-Key, family_id, experience_id, child_id, cost, status,
            fulfilled_by, fulfilled_at)
school_events(id, family_id, child_id, source (manual|fiap), kind, title, subject,
              date, time, external_id)                unique(child_id, source, external_id)
notifications(id, family_id, recipient_guardian_id, child_id, kind, title, body, ref_id, read_at)
audit_entries(id, family_id, guardian_id, action, summary)               -- histórico P05

saldo da criança = sum(point_entries.amount)  (nunca gravado)
```

- Sem RLS ([ADR-0018](adr/0018-backend-nestjs-postgresql.md)): toda consulta da API filtra por `family_id` **no `where`**,
  e as tabelas da criança têm FK composta `(child_id, family_id) → children(id, family_id)`, então o banco recusa misturar famílias.
- Ocorrências nascem **sob demanda** ao ler a agenda; `agendada` de dia que já acabou vira `nao_realizada` (sem tirar pontos).
- Aprovar, devolver, trocar e pedir ajuda são transações na API (o que a primeira versão chamava de RPC).
