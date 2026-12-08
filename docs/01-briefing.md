# 01 — Briefing e requisitos

Fonte: *POSTECH – FRNT – Hackathon – Fase 5* (PDF da FIAP). Este arquivo resume o PDF
e dá um **ID a cada requisito**, para que a [matriz de requisitos](06-matriz-requisitos.md)
e as ADRs possam apontar para eles.

## Contexto

- **Tema:** Parenting Tools, ferramentas voltadas para a família.
- **Cliente fictício:** grupo Alun / FIAP School, com alunos do Fundamental I ao Médio técnico (**6 a 18 anos**).
- **Objetivo:** ajudar pais e familiares a **gamificar tarefas** e acompanhar as crianças de forma divertida e **centralizada**.
- **Entregas:** versão **Web** e versão **Mobile**.
- **Critério do prêmio:** criatividade, inovação e completude. Features extras são bem-vindas.

## Dores dos pais (problema)

| ID | Dor |
|---|---|
| D1 | Repetir as mesmas cobranças todos os dias |
| D2 | Não saber, com certeza, se a tarefa foi mesmo feita |
| D3 | Rotina espalhada: agenda escolar, grupos de mensagem, quadro na geladeira, memória |
| D4 | Dependência do lembrete dos pais, sem desenvolver autonomia |
| D5 | Dois ou mais responsáveis sem sincronia sobre o que foi combinado |
| D6 | Pouco tempo para acompanhar e nenhuma visão rápida da semana |

## Oportunidades frente ao mercado (diferenciais esperados)

| ID | Oportunidade |
|---|---|
| O1 | O mercado usa punição → usar a filosofia **Montessori**: motivação interna e consequências lógicas |
| O2 | Recompensa só em pontos → ligar a recompensa ao **domínio de habilidade** |
| O3 | Acessibilidade ausente → entender e apoiar necessidades diferentes |
| O4 | Escola fora do app → **rotina escolar como carro-chefe** |

## 1. Área da Criança

O cadastro e o login inicial são feitos por um responsável.

| ID | Tela / feature | Descrição |
|---|---|---|
| C01 | Meu dia | Linha do tempo visual (manhã, tarde, noite), **uma atividade em destaque por vez**, ícones e fotos grandes |
| C02 | Tarefa guiada | A tarefa abre **em etapas**, com **temporizador visual** |
| C03 | Eu escolho | Em parte das tarefas, a criança decide **a ordem** ou escolhe **1 entre 3 opções** definidas pelos pais |
| C04 | Modo foco | Tela sem distrações e sem notificações durante a atividade, com **relógio visual do tempo restante** |
| C05 | Meu progresso | Progresso, conquistas e habilidades |
| C06 | Loja de trocas | Troca de pontos por **experiências** cadastradas pela família |
| C07 | Ajuda na tarefa | Botão **"preciso de ajuda"** que avisa o responsável, **sem punir** |

## 2. Área dos Pais

Os responsáveis entram com e-mail e senha.

| ID | Feature | Descrição |
|---|---|---|
| P01 | Painel da semana | Visão **por filho**: feito, pendente, aguardando confirmação |
| P02 | Fila de confirmação | Tarefas enviadas pelos filhos, aprovadas com **1 toque ou em lote** |
| P03 | CRUD de tarefas | Título, ícone, categoria, etapas (opcional), recorrência, horário, **nível de confirmação exigido**, pontos |
| P04 | Recompensas e experiências | Cadastro de experiências (escolher o filme, cozinhar juntos, passeio) e o custo em pontos |
| P05 | Vários responsáveis | Convite para outro responsável, mesmas permissões, **histórico de quem aprovou o quê** |
| P06 | Gestão de crianças | Cadastro de múltiplos filhos |
| P07 | Agenda escolar | Provas, entregas e eventos da escola **na mesma linha do tempo** |
| P08 | Alertas úteis | Notificação **resumida** |

## 3. Personalização (configurada na área dos pais)

| ID | Preferência | Detalhe |
|---|---|---|
| A01 | Leitura | Tamanho da fonte em **até 4 níveis**, respeitando a escala do sistema |
| A02 | Cores | Contraste padrão ou alto; tema claro ou escuro |
| A03 | Fonte | Fonte de leitura facilitada, com opção para **dislexia** |
| A04 | Complexidade da interface | **Modo simples** (uma coisa por tela) ou padrão |
| A05 | Baixo estímulo | Movimento reduzido; sons ligados ou desligados |

## 4. Tecnologias esperadas

| ID | Área | Exigência |
|---|---|---|
| T01 | Arquitetura | Separação clara entre módulos (painel, tarefas, perfil, configurações) |
| T02 | Arquitetura | Comunicação entre microapps, **caso utilize** |
| T03 | Mobile | Flutter ou React Native |
| T04 | Mobile | **Coerência visual e cognitiva** com a versão Web |
| T05 | Clean Architecture | Camada de domínio isolada |
| T06 | Clean Architecture | Casos de uso independentes de UI |
| T07 | Clean Architecture | Adaptadores e interfaces bem definidos |
| T08 | Web | React, Angular ou Next.js |
| T09 | Acessibilidade | Ajustes reais de legibilidade (fonte, contraste, espaçamento) |
| T10 | Acessibilidade | Botões e áreas clicáveis ampliadas |
| T11 | Acessibilidade | Feedback claro após cada ação |
| T12 | Acessibilidade | Redução de complexidade visual |
| T13 | Acessibilidade | Animações suaves e controláveis |
| T14 | Qualidade | Testes, CI/CD e boas práticas |

## Entregáveis

| ID | Entregável |
|---|---|
| E01 | Repositórios no GitHub, **públicos** (podem ser separados) |
| E02 | Vídeo explicando **cada decisão e cada feature** ligada aos requisitos, **máximo 15 min** (o tempo influencia a nota) |
| E03 | Links do vídeo e do projeto enviados na plataforma FIAP em `.docx` ou `.txt`, ou um `.zip` com vídeo + links |
| E04 | **Não** enviar `.env` ou `README.md` soltos na raiz da plataforma: sempre dentro de `.zip` ou `.txt` |
