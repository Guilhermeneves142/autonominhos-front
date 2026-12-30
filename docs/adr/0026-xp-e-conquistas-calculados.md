# ADR-0026 — Pontos gastam, XP não: progresso calculado do histórico

- **Status:** Aceita
- **Complementa:** [ADR-0006](0006-pontos-ledger-rpc.md) (extrato) e [ADR-0010](0010-gamificacao-nao-punitiva.md) (gamificação não punitiva)
- **Requisitos:** P01, P02, P04, C05, C06, C07; regras R1–R4, R9 e R10 do [domínio](../05-dominio.md)

## Contexto
A gamificação tem três pilares: **pontos** (moeda), **XP por habilidade** e **conquistas**. Se XP e pontos fossem o mesmo número,
resgatar uma recompensa apagaria o progresso da criança. E, no protótipo, duas conquistas olhavam só a semana atual: sumiam na segunda-feira.

## Decisão
1. **Pontos** são consumíveis: saldo = soma do extrato. Toda tarefa concluída credita os pontos do modelo dela.
2. **XP** é a quantidade de tarefas concluídas ligadas à habilidade (R9). Não há tabela nem coluna de XP: a conta sai das ocorrências,
   e trocar pontos não mexe em ocorrências. Os limiares são 5, 15 e 30.
3. **Conquistas** também são calculadas, sobre a jornada **inteira**. O histórico só cresce, então nenhuma conquista se perde.
4. Concluir passa sempre pelo `CompletionService` do back, venha da criança (`auto`) ou da aprovação: credita e, se a habilidade subiu
   de nível, avisa os responsáveis. Em "Consigo sozinho", o aviso sugere trocar a confirmação para "Confio em você" (R10).
5. **Aprovar em lote é tudo ou nada**, e aprovar de novo não credita em dobro, nem com dois responsáveis ao mesmo tempo.
6. O painel da semana mostra **onde um apoio ajuda mais**: as tarefas com mais pedidos de ajuda e novas tentativas. É para o responsável
   oferecer ajuda, então não aparece para a criança.
7. **Pedir ajuda** não muda a tarefa nem os pontos, e conta para a conquista "Pedir ajuda também é coragem".

## Consequências
- ✅ Nenhuma migration: as tabelas da [ADR-0020](0020-modelo-de-dados.md) já bastavam, e não existe XP dessincronizado do histórico.
- ✅ Conquista nova vale para trás, sem script.
- ⚠️ Mudar a habilidade de uma tarefa leva junto o XP que ela já rendeu.
- ⚠️ A conta relê o histórico da criança a cada consulta. Para uma família é pouco; com anos de uso, vale guardar um resumo por mês.
- ⚠️ Na Web, "Meu dia" e a tarefa guiada ainda usam dados locais (módulo 2). Até serem ligadas, o que a criança faz ali não chega à fila da API.
