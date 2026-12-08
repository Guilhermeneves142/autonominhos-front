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
    recurrence (RRULE)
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

## Esquema do banco (primeira versão)

```
families(id, name, created_at)
guardians(id = auth.users.id, family_id, display_name, pin_hash)
family_invites(id, family_id, email, token, invited_by, accepted_at)
children(id, family_id, name, avatar_url, birth_year, school_grade)
child_preferences(child_id, font_level 1–4, contrast, theme, reading_font,
                  letter_spacing, complexity, reduced_motion, sounds_on, age_theme)
guardian_preferences(guardian_id, ...mesmos campos)
device_pairings(id, child_id, code_hash, expires_at, paired_at, revoked_at)
skills(id, family_id null=padrão, name, icon)
task_templates(id, family_id, title, icon, category, steps jsonb, rrule,
               period, time, estimated_minutes, confirmation_level, points,
               skill_id, choice_group_id, assigned_child_ids uuid[], archived_at)
task_occurrences(id, template_id, child_id, date, status, chosen_order,
                 evidence_path, started_at, submitted_at, updated_at)
approvals(id, occurrence_id, guardian_id, decision, note, created_at)
point_entries(id, child_id, amount, reason, ref_id unique, created_by, created_at)
experiences(id, family_id, title, icon, cost, suggested_by_child_id, active)
redemptions(id, experience_id, child_id, status, created_at, fulfilled_at)
help_requests(id, occurrence_id, child_id, created_at, acknowledged_by, acknowledged_at)
school_events(id, child_id, source (manual|fiap), kind (prova|entrega|evento),
              title, subject, due_at, external_id)
notifications(id, family_id, recipient_guardian_id, kind, payload, read_at)

view child_balance  = sum(point_entries.amount) group by child_id
view week_overview  = ocorrências por filho × status na semana (P01)

rpc submit_task(occurrence_id, evidence_path?)
rpc approve_tasks(occurrence_ids uuid[], decision, note?)  -- lote (P02)
rpc redeem_reward(experience_id, child_id)
rpc request_help(occurrence_id)
rpc pair_device(code) / rpc create_pairing_code(child_id)
```

Toda tabela tem RLS por `family_id`, direto ou via `child_id → children.family_id`.
