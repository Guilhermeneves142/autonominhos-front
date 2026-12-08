# 06 — Matriz de requisitos

Cada requisito do [briefing](01-briefing.md) com a decisão que o atende, onde fica no código,
como provamos que funciona e em que momento aparece no vídeo de 15 minutos.

## Área da Criança

| ID | Requisito | Decisão / ADR | Módulo / rota | Como testar | Vídeo |
|---|---|---|---|---|---|
| C01 | Meu dia: linha do tempo, 1 em destaque, ícones grandes | [0011](adr/0011-timeline-e-agenda-escolar.md), [0009](adr/0009-modo-simples-baixo-estimulo.md) | `(child)/meu-dia` | Unit: `getTimeline` ordena tarefas + escola; RNTL: item atual tem `accessibilityState.selected` | Demo criança |
| C02 | Tarefa guiada: etapas + temporizador visual | [0003](adr/0003-clean-architecture.md), R7/R8 | `(child)/tarefa/[id]` | Unit: avanço de etapas; o temporizador não encerra a tarefa | Demo criança |
| C03 | Eu escolho: ordem ou 1 de 3 | [0010](adr/0010-gamificacao-nao-punitiva.md), R6 | `(child)/tarefa/[id]` | Unit: o bloco de escolha aceita exatamente 1 | Demo + Montessori |
| C04 | Modo foco: sem distrações, relógio visual | [0012](adr/0012-notificacoes.md) | `(child)/tarefa/[id]?foco=1` | Unit: `NotificationService` é silenciado durante o foco | Demo + limitação do SO |
| C05 | Meu progresso: conquistas e habilidades | [0010](adr/0010-gamificacao-nao-punitiva.md), R9/R10 | `(child)/progresso` | Unit: limiares de domínio; evento `SkillLevelReached` | Diferencial O2 |
| C06 | Loja de trocas: experiências | [0006](adr/0006-pontos-ledger-rpc.md), R1/R2 | `(child)/loja` | Integração: `redeem_reward` sem saldo falha | Demo |
| C07 | "Preciso de ajuda" sem punição | [0012](adr/0012-notificacoes.md) | botão global em `(child)/tarefa` | Unit: `requestHelp` não toca no extrato | Diferencial O1 |

## Área dos Pais

| ID | Requisito | Decisão / ADR | Módulo / rota | Como testar | Vídeo |
|---|---|---|---|---|---|
| P01 | Painel da semana por filho | [0007](adr/0007-estado.md) | `(guardian)/painel` | Unit: agregação `week_overview` | Demo pais |
| P02 | Fila de confirmação, 1 toque ou lote | [0006](adr/0006-pontos-ledger-rpc.md), R3/R4 | `(guardian)/aprovacoes` | Integração: aprovar em lote credita uma vez só | Demo + Realtime com 2 aparelhos |
| P03 | CRUD de tarefas completo | [0003](adr/0003-clean-architecture.md) | `(guardian)/tarefas` | Unit: validação Zod; RRULE gera ocorrências | Demo |
| P04 | Experiências e custo | [0010](adr/0010-gamificacao-nao-punitiva.md) | `(guardian)/recompensas` | Unit: custo > 0 | Demo |
| P05 | Vários responsáveis + histórico | [0004](adr/0004-supabase-baas.md), R3 | `(guardian)/familia` | Integração: `approved_by` gravado; RLS bloqueia outra família | Diferencial |
| P06 | Múltiplos filhos | [0005](adr/0005-personas-e-sessao-crianca.md) | `(guardian)/familia` | E2E: cadastrar 2 filhos e trocar de perfil | Demo |
| P07 | Agenda escolar na mesma linha do tempo | [0011](adr/0011-timeline-e-agenda-escolar.md) | `(guardian)/agenda` | Unit: a porta `SchoolCalendarProvider` com adaptador mock | **Carro-chefe O4** |
| P08 | Alertas resumidos | [0012](adr/0012-notificacoes.md) | Edge Function `daily-digest` | Unit: montagem do resumo | Demo |

## Personalização

| ID | Requisito | Decisão / ADR | Como testar | Vídeo |
|---|---|---|---|---|
| A01 | Fonte em 4 níveis × escala do sistema | [0008](adr/0008-preferencias-motor-de-tema.md) | Unit: `createTheme` gera os 4 níveis; snapshot visual a 200% | Antes/depois |
| A02 | Contraste alto, claro/escuro | [0008](adr/0008-preferencias-motor-de-tema.md) | Unit: todas as paletas passam 4,5:1 (AA) e 7:1 (alto contraste) | Antes/depois |
| A03 | Fonte facilitada / dislexia | [0008](adr/0008-preferencias-motor-de-tema.md) + [03](03-fundamentos-pedagogicos.md) | Unit: tokens de espaçamento mudam junto | "Fomos além da fonte" |
| A04 | Modo simples | [0009](adr/0009-modo-simples-baixo-estimulo.md) | RNTL: no modo simples, "Meu dia" mostra 1 item | Antes/depois |
| A05 | Baixo estímulo: movimento e sons | [0009](adr/0009-modo-simples-baixo-estimulo.md) | Unit: `MotionService` devolve duração 0 | Antes/depois |

## Tecnologias

| ID | Requisito | Decisão / ADR |
|---|---|---|
| T01 | Módulos separados | [0013](adr/0013-modulos-sem-microfrontend.md) |
| T02 | Microapps (opcional) | [0013](adr/0013-modulos-sem-microfrontend.md): não usamos, e justificamos |
| T03 | React Native | [0001](adr/0001-expo-router-universal.md) |
| T04 | Coerência Web/Mobile | [0001](adr/0001-expo-router-universal.md): o mesmo código |
| T05–T07 | Clean Architecture | [0003](adr/0003-clean-architecture.md) |
| T08 | Web em React | [0001](adr/0001-expo-router-universal.md): react-native-web é React |
| T09–T13 | Acessibilidade | [0008](adr/0008-preferencias-motor-de-tema.md), [0009](adr/0009-modo-simples-baixo-estimulo.md), [03](03-fundamentos-pedagogicos.md) |
| T14 | Testes e CI/CD | [0014](adr/0014-testes-e-ci-cd.md) |

## Dores do briefing → resposta

| Dor | Resposta do app |
|---|---|
| D1 Repetir cobranças | Rotina recorrente visível para a criança; lembrete enviado pelo app, não pelos pais |
| D2 Não saber se foi feito | Nível de confirmação (foto/responsável) + fila de aprovação |
| D3 Rotina espalhada | Linha do tempo única: casa + escola |
| D4 Sem autonomia | Tarefa guiada + Eu escolho + autonomia progressiva (R10) |
| D5 Responsáveis sem sincronia | Realtime + histórico de quem aprovou |
| D6 Sem visão rápida | Painel da semana + resumo diário |

## Roteiro sugerido do vídeo (≤ 15 min)

| Tempo | Bloco |
|---|---|
| 0:00–1:00 | Problema (D1–D6) e o que o mercado faz de errado ([02](02-pesquisa-mercado.md)) |
| 1:00–3:00 | Arquitetura: um código, três plataformas; Clean Architecture; Supabase atrás de portas |
| 3:00–7:00 | Demo da área dos pais (P01–P08), com dois aparelhos mostrando o Realtime |
| 7:00–11:00 | Demo da área da criança (C01–C07) com o recorte Montessori |
| 11:00–13:00 | Acessibilidade: antes/depois de cada preferência (A01–A05) |
| 13:00–14:30 | Testes, CI/CD, pipeline verde |
| 14:30–15:00 | Fechamento: diferenciais e próximos passos (API real da FIAP School) |
