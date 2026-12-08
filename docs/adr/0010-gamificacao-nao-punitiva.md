# ADR-0010 — Gamificação não punitiva, ligada a habilidade

- **Status:** Aceita
- **Requisitos:** O1, O2, C03, C05, C06, P04
- **Base:** [03-fundamentos-pedagogicos.md](../03-fundamentos-pedagogicos.md), [02-pesquisa-mercado.md](../02-pesquisa-mercado.md)

## Contexto
O mercado usa sequências que zeram (KidKarma, ChoreQuest), perda de vida (Habitica) e
competição entre irmãos (Modak). A meta-análise de Deci, Koestner & Ryan (1999) mostra
que recompensas tangíveis esperadas reduzem a motivação interna. O briefing, porém, pede
pontos e loja.

## Decisão
1. **Nada tira pontos.** Não há sequência, vida nem penalidade. "Devolver" uma tarefa = `tentar_de_novo`, com recado.
2. **Três camadas de progresso**, nesta ordem de destaque:
   1. **Habilidades** com níveis de domínio (descobrindo → praticando → consigo sozinho → ensino os outros).
   2. **Conquistas** que descrevem o que a criança aprendeu.
   3. **Pontos**, em segundo plano, só para a loja.
3. **A loja só tem experiências em família** (P04). A criança pode **sugerir** experiências, que os pais aprovam (acordo feito junto).
4. **Eu escolho** (C03): a ordem das tarefas ou 1 entre 3 opções.
5. **Autonomia progressiva:** ao chegar em "consigo sozinho", o app sugere aos pais trocar a confirmação para `auto`.
6. **Feedback descritivo** em vez de elogio genérico (catálogo de mensagens no `domain`).
7. **Sem ranking entre irmãos.**

## Consequências
- ✅ Diferencial claro frente aos 15 apps analisados (O1, O2).
- ⚠️ Menos "dopamina" que os concorrentes. Compensamos com celebração visual (controlável) e progresso de habilidade bem visível.
