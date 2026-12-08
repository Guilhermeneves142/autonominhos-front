# 02 — Pesquisa de mercado (benchmark)

Pesquisa feita em dez/2026 com busca na web e leitura das páginas de comparativo,
das lojas de apps e de reviews. As fontes de cada linha estão em [referencias.md](referencias.md).

> **Cuidado com a fonte:** boa parte do material vem de páginas de loja, de comparativos
> feitos por concorrentes (ex.: Greenlight) ou de reviews patrocinados. Preços e recursos
> mudam. Usamos isto para **inspiração de produto**, não como verdade absoluta.

## Os quatro grupos do mercado

| Grupo | Apps | Proposta | Problema para o nosso briefing |
|---|---|---|---|
| **1. Mesada e dinheiro real** | Greenlight, BusyKid, Modak Makers | Tarefa vira dinheiro num cartão pré-pago, com investimento e educação financeira | Recompensa extrínseca pura. Modak premia **quem termina primeiro** entre irmãos, o que gera competição |
| **2. Pontos e jogo** | KidKarma, Levelty, Joon, SmartChores, ChoreQuest, Kikaroo, Habitica | Pontos, XP, avatares, pet virtual, sequências (streaks) | Recompensa ligada à **quantidade** de tarefas. Sequências e perda de vida (Habitica) **punem** |
| **3. Organizador da família** | S'moresUp, Nori, OurHome, Cozi | Tarefas + calendário familiar + listas de compras | Calendário genérico, **sem integração com a escola** |
| **4. Rotina visual e neurodiversidade** | Goally, Brili, Tiimo, Lil Planner, ASD Tools | Agenda visual, etapas, temporizador visual, apoio para TDAH e autismo | Muito focados em terapia; pouca gestão entre responsáveis; Tiimo é para adolescentes e adultos |

**Conclusão:** nenhum app pesquisado junta os quatro grupos. O espaço do nosso app é
**rotina visual (grupo 4) + organização da família (grupo 3) + gamificação sem punição
ligada a habilidade + agenda escolar**.

## Ficha de cada app

### S'moresUp
- Pontos por tarefa; **os pais aprovam** e definem o valor das recompensas.
- Calendário familiar compartilhado, sincronizado com o Google Calendar; acompanhamento de metas.
- Básico gratuito; Premium US$ 7,99/mês.

### Nori
- Organizador com IA: adiciona tarefas **por voz, por foto de um quadro escrito à mão ou por e-mail encaminhado**.
- Estrelas trocadas por recompensas definidas pelos pais; rotinas recorrentes; refeições e compras.
- Tem um **aparelho de parede** sempre visível (Family Hub).

### Greenlight
- Cartão de débito infantil; tarefa com valor em dinheiro; os pais aprovam e a mesada cai automaticamente.
- Educação financeira gamificada (Level Up) com quizzes e progresso.

### KidKarma
- Pontos e recompensas com foco em **reforço positivo**, de 2 anos até adolescentes.
- **A criança entra sem e-mail nem senha, escaneando um QR code.**
- As crianças criam as próprias recompensas; gráficos de progresso; sequências.
- **Os dois responsáveis no mesmo painel** (co-parentalidade).

### BusyKid
- Mesada num cartão Visa pré-pago; tarefas pré-definidas **por idade**.
- Divide a mesada em guardar/doar/gastar.

### Modak Makers
- Cartão de débito gratuito; tarefas recorrentes.
- Com vários filhos, **o primeiro a terminar ganha** (competição entre irmãos).

### OurHome
- Gratuito; tarefas em **5 categorias**; pontos trocados por recompensas aprovadas.
- **Barra de progresso** mostrando quanto falta para a recompensa desejada.
- Calendário familiar e lista de compras.

### Levelty
- Gamificado para crianças menores, **desenvolvido com terapeutas**.
- Avatar ou foto; conquistas; **os pais definem metas e ligam tarefas a elas**, então a criança vê o progresso em direção a algo concreto.

### Joon
- Voltado a TDAH. **Dois apps separados:** um para os pais e um jogo para a criança.
- As tarefas viram **missões (quests)**; a criança cuida de um **pet virtual** com moedas e XP.
- Os pais aprovam; biblioteca de tarefas por idade.
- US$ 12,99/mês ou US$ 89,99/ano.

### Goally
- Suíte terapêutica para crianças com deficiência.
- **Agendas visuais, checklists, quadro de fichas (token board)**, rastreio de comportamento, **comunicação alternativa (AAC)**, **temporizador visual regressivo**.
- Os pais montam rotinas **num portal web**, e elas vão direto para o aparelho da criança.
- Recompensas personalizadas e celebração com confete.

### Brili Routines
- Temporizador visual que mostra **a atividade atual dentro da rotina inteira**.
- Os pais definem o horário de início ou de fim da rotina e **o app calcula o resto**.
- Estrelas por atividade; lembretes sonoros suaves. Baseado em pesquisa sobre TDAH e práticas de terapia cognitivo-comportamental.

### Tiimo
- Planejador visual para perfis cognitivos diversos (TDAH, autismo, ansiedade).
- Visão do dia **colorida por categoria**, arrastar e soltar, **temporizador de foco calmo**.
- Co-desenhado com especialistas. Público: adolescentes e adultos.

### Habitica
- O dia a dia vira um RPG: hábitos, tarefas diárias e lista de tarefas; grupos e missões coletivas.
- **Deixar uma tarefa diária sem fazer tira vida do personagem** (punição).
- Classificação 13+ (Common Sense Media), com compras e mensagens.

### SmartChores / ChoreQuest / Kikaroo
- XP, moedas, níveis, sequências, minijogos.
- SmartChores tem **modo pais protegido por PIN**, para crianças de 4 a 13 anos.

## Matriz de features: mercado × nosso app

Legenda: ✅ confirmado nas fontes · ◐ parcial · ✖ ausente ou contrário · — não encontrado nas fontes

| Feature (ID do briefing) | S'moresUp | KidKarma | OurHome | Levelty | Joon | Goally | Brili | Habitica | **Nosso app** |
|---|---|---|---|---|---|---|---|---|---|
| Linha do tempo visual do dia (C01) | — | — | — | — | — | ✅ | ✅ | ◐ | ✅ |
| Tarefa em etapas + temporizador (C02) | — | — | — | — | — | ✅ | ✅ | ✖ | ✅ |
| Criança escolhe ordem/opção (C03) | — | ◐ (escolhe a recompensa) | — | — | — | — | — | ✖ | ✅ |
| Modo foco (C04) | — | — | — | — | — | ◐ | ◐ | ✖ | ✅ |
| Habilidades / domínio (C05, O2) | ✖ | ✖ | ✖ | ◐ (metas) | ✖ | ◐ | ✖ | ✖ | ✅ |
| Loja de **experiências** (C06) | ✅ | ✅ | ✅ | ✅ | ◐ (itens do jogo) | ✅ | — | ◐ | ✅ |
| "Preciso de ajuda" (C07) | — | — | — | — | — | ◐ (AAC) | — | ✖ | ✅ |
| Aprovação pelos pais (P02) | ✅ | ✅ | ✅ | — | ✅ | — | — | ✖ | ✅ + lote |
| Vários responsáveis (P05) | ◐ | ✅ | ◐ | — | — | — | — | ✖ | ✅ + auditoria |
| Agenda escolar (P07, O4) | ◐ (calendário genérico) | ✖ | ◐ (calendário genérico) | ✖ | ✖ | ✖ | ✖ | ✖ | ✅ **carro-chefe** |
| Resumo / alertas (P08) | — | — | — | — | — | — | ◐ (lembretes) | ✖ | ✅ |
| Preferências de acessibilidade (A01–A05) | — | — | — | — | — | ◐ | — | ✖ | ✅ |
| Sem punição (O1) | ✅ | ◐ (sequências) | ✅ | ✅ | ✅ | ✅ | ✅ | ✖ (perde vida) | ✅ |
| Web + Mobile (T04) | — | — | — | — | ✖ (2 apps) | ✅ (portal web) | ✖ (iPad) | ✅ | ✅ mesmo código |

## Lacunas = nossos diferenciais

1. **Escola dentro do app (O4).** Nenhum concorrente integra a agenda escolar. Os que têm calendário oferecem um calendário genérico da família. Com a FIAP School, esse é o nosso carro-chefe.
2. **Recompensa ligada a habilidade (O2).** Só o Levelty chega perto, ligando tarefas a metas. Ninguém mede **domínio** de uma habilidade.
3. **Sem punição de verdade (O1).** Sequências que "quebram", perda de vida e competição entre irmãos são comuns. Nós não teremos nenhum dos três.
4. **Acessibilidade configurável (O3).** Os apps de neurodiversidade adaptam o conteúdo, mas quase nenhum expõe preferências de fonte, contraste, densidade e movimento.
5. **Auditoria entre responsáveis (P05, D5).** Vários apps têm "co-parent", mas nenhum destaca o **histórico de quem aprovou o quê**.

## O que vamos aproveitar (boas ideias do mercado)

| Ideia | De onde | Como entra no nosso app |
|---|---|---|
| Criança entra sem e-mail, por QR code | KidKarma | **Pareamento do aparelho da criança**: o responsável mostra um QR/código e o aparelho fica vinculado ao perfil ([ADR-0005](adr/0005-personas-e-sessao-crianca.md)) |
| Modo pais protegido por PIN | SmartChores | PIN do adulto para sair da área da criança |
| Os pais montam no portal web, a rotina vai para o aparelho da criança | Goally | Exatamente o nosso fluxo Web (pais) → Mobile (criança), com o mesmo código |
| Temporizador que mostra a atividade dentro da rotina inteira | Brili | "Meu dia" + "Tarefa guiada" (C01, C02) |
| Os pais definem início/fim e o app calcula os horários | Brili | Assistente de rotina no CRUD (P03) |
| Barra de progresso até a recompensa | OurHome | Loja de trocas mostra "faltam X pontos" (C06) |
| Tarefas ligadas a uma meta | Levelty | Tarefa → habilidade → nível de domínio (C05) |
| Biblioteca de tarefas por idade | Joon, BusyKid | Modelos prontos por faixa etária (6–9, 10–13, 14–18) no CRUD |
| Adicionar tarefa por foto do quadro / voz | Nori | **Extra opcional**, se sobrar tempo |
| Celebração visual | Goally | Celebração **controlável** (respeita o baixo estímulo, A05) |
| Categorias coloridas | Tiimo, OurHome | Cor + ícone por categoria (nunca só a cor, por acessibilidade) |

## O que vamos evitar

| Padrão do mercado | Por quê |
|---|---|
| Sequências que zeram | Punição disfarçada; contraria O1 |
| Perder vida/pontos por não fazer | Punição explícita (Habitica) |
| "O primeiro a terminar ganha" | Competição entre irmãos (Modak); Montessori recomenda tirar a competição |
| Dinheiro real | Fora do escopo e recompensa extrínseca pura |
| Dois apps separados (pais/criança) | Aumenta o custo e quebra a coerência (T04). Fazemos **um app com duas visões** |
| Recursos sociais / mensagens com estranhos | Risco de privacidade para crianças (alerta da Common Sense Media no Habitica) |
