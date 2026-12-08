# ADR-0011 — Linha do tempo unificada e agenda escolar como porta

- **Status:** Aceita
- **Requisitos:** C01, P07, O4, D3

## Contexto
"Escola fora do app" é a principal lacuna do mercado: nenhum dos apps analisados integra
a agenda escolar. Não temos uma API real da FIAP School.

## Decisão
- Modelo de leitura `TimelineItem = TaskOccurrence | SchoolEvent`, ordenado por período (manhã/tarde/noite) e horário. O caso de uso `getTimeline(childId, date)` faz a junção.
- Porta `SchoolCalendarProvider` com dois adaptadores:
  - `ManualSchoolCalendar`: os pais cadastram provas, entregas e eventos.
  - `FiapSchoolMockAdapter`: simula uma integração com a FIAP School (dados fixos/JSON), deixando claro o ponto de extensão.
- Eventos escolares geram **tarefas sugeridas** (ex.: prova de matemática na sexta → "estudar 20 min" de terça a quinta), que os pais aceitam com 1 toque.

## Consequências
- ✅ Carro-chefe do vídeo: "quando a FIAP School abrir a API, é só trocar o adaptador".
- ✅ Combate a rotina espalhada (D3).
