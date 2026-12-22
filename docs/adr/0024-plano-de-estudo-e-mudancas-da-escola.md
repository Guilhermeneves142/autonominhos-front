# ADR-0024 — Plano de estudo ligado à prova e mudanças vindas da escola

- **Status:** Aceita
- **Complementa:** [ADR-0011](0011-timeline-e-agenda-escolar.md) (porta da agenda escolar), [ADR-0012](0012-notificacoes.md) (avisos) e [ADR-0020](0020-modelo-de-dados.md) (ocorrências sob demanda)
- **Requisitos:** P07, P08, O4

## Contexto
O plano de estudo era uma tarefa diária comum, ligada à prova só pelo título, e não terminava nunca. A sincronização
com a FIAP School só criava compromissos: prova remarcada ou cancelada continuava errada na agenda.

## Decisão
1. **Vínculo no banco:** `school_events.study_task_id` aponta para a tarefa do plano. `POST /school-events/:id/study-plan`
   cria a tarefa e o vínculo; repetir com o plano ativo não cria outro.
2. **O plano vale até a véspera.** Ele termina (a tarefa é arquivada) quando o dia da prova chega, ou quando ela é
   apagada, cancelada ou muda de data. O que já foi feito e os pontos ficam. Para a data nova, o responsável cria outro.
3. **Quem encerra é a agenda, não o módulo de tarefas.** Como não há agendador (ADR-0020), o plano vencido é encerrado
   na primeira leitura da agenda escolar ou dos avisos.
4. **Cancelamento vem dito pela escola** (`cancelled: true` na porta). Sumir da resposta **não** cancela: pode ser
   resposta parcial ou algo que a origem deixou de listar. O que já passou não é apagado.
5. **Aviso** só quando muda o dia ou a hora, ou quando cancela. Correção de título entra em silêncio.
6. O adaptador simulado usa **dias fixos do calendário**, com a data no `externalId`. Assim a prova não "remarca" sozinha a cada dia.

## Consequências
- ✅ A promessa "até a prova" passa a ser verdade, sem mudar a regra das tarefas.
- ✅ Trocar o adaptador pela API real só exige informar os cancelados.
- ⚠️ Se ninguém abrir a agenda nem os avisos, a tarefa de uma prova com mais de uma semana de antecedência pode aparecer
  para a criança no dia da prova, até a primeira leitura. Com menos de uma semana isso não acontece no dia da prova:
  a tarefa já nasce só com os dias da semana até a véspera.
