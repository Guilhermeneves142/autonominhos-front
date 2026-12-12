# ADR-0020 — Modelo de dados: família em toda tabela, fuso, ocorrências sob demanda e soft delete mínimo

- **Status:** Aceita
- **Complementa:** [ADR-0018](0018-backend-nestjs-postgresql.md) e [ADR-0006](0006-pontos-ledger-rpc.md); atualiza a seção "Esquema do banco" do [05-dominio.md](../05-dominio.md)
- **Requisitos:** P03, P05, C01, C03; regras R1–R7 do domínio

## Contexto
A revisão do `schema.prisma` contra o domínio e o `@app/domain` encontrou: atribuição de criança em `uuid[]`
(sem FK, aceitava criança de outra família), bloco "Eu escolho" sem tabela, nenhum fuso horário (mas "hoje" e
"o dia acabou" dependem dele), `ON DELETE RESTRICT` que impediria apagar uma família com aprovações, avisos com um
"lido" só para todos os responsáveis, extrato imutável só por convenção e nenhuma tabela de histórico (P05).
Sem RLS ([ADR-0018](0018-backend-nestjs-postgresql.md)), o isolamento por família depende só do código.

## Decisão
1. **`family_id` em toda tabela de negócio**, também nas da criança (ocorrências, extrato, trocas, escola, pareamento,
   pedidos de ajuda). Elas usam **FK composta** `(child_id, family_id) → children(id, family_id)` (o mesmo vale para
   modelo e ocorrência). Todo módulo filtra com o mesmo `where: { familyId }`, e o **banco** recusa misturar famílias
   (ex.: atribuir criança de outra família a uma tarefa vira erro de FK, respondido como 422).
2. **Recorrência simplificada**, como no domain: `weekdays smallint[]` + `time 'HH:MM'` + `period`. Sem RRULE.
3. **Fuso da família** (`families.timezone`, IANA, padrão `America/Sao_Paulo`). Dia civil em `date`, instante em
   `timestamptz` (UTC), horário local em texto.
4. **Ocorrências sob demanda:** ao ler a agenda, a API cria as que faltam (a unique `(template, criança, dia)` evita
   duplicar) e marca como `nao_realizada` as `agendada` de dias que já acabaram. Sem cron. Editar ou arquivar um modelo
   apaga só as `agendada` de hoje em diante, que renascem com o modelo novo.
5. **Soft delete só onde o histórico depende da linha:** `task_templates` e `experiences` (`archived_at`). O resto é
   apagado de verdade; apagar a criança apaga tudo dela (LGPD).
6. **Tabelas novas:** `task_assignments` (modelo × criança), `choice_groups` (R6, até 3 opções) e `audit_entries`
   (histórico P05, gravado na mesma transação da ação).
7. **Auditoria de colunas:** tabela que muda tem `created_at` e `updated_at`; imutável (extrato, aprovação), só `created_at`.
   O extrato guarda quem agiu (`actor_kind` + `actor_id`); a troca guarda o custo do momento.
8. **Avisos com uma linha por responsável** (cada um tem o seu "lido").
9. **Regras no banco que o Prisma não modela** (SQL escrito à mão na migration): CHECKs (pontos ≥ 0, `amount ≠ 0`,
   `weekdays` 0–6, `HH:MM`, `font_level` 1–4) e um trigger que **bloqueia UPDATE** no extrato.
10. As **habilidades padrão** (Cuidar de mim, Organização, Estudo, Ajudar em casa, Leitura) nascem na migration,
    com ids fixos, para existirem em todo ambiente.

## Consequências
- ✅ Defesa em profundidade: mesmo um `where` esquecido não grava dado cruzado entre famílias.
- ✅ Um padrão só de consulta para os quatro módulos; índices simples (`family_id, status`).
- ✅ Nenhum job para manter a agenda; testes controlam "hoje" com um relógio fixo.
- ⚠️ `family_id` repetido nas tabelas da criança (a FK composta mantém coerente).
- ⚠️ A primeira leitura de um intervalo grande cria linhas: a agenda aceita no máximo 31 dias por vez.
- ⚠️ Remover um responsável com aprovações fica bloqueado (`NoAction`) até o módulo de convites decidir o que fazer.
