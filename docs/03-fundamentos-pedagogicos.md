# 03 — Fundamentos pedagógicos e de acessibilidade

O briefing pede para pesquisar Montessori (O1) e apoiar necessidades diferentes (O3).
Aqui está o que a pesquisa diz e **como isso vira regra de produto**. Fontes em
[referencias.md](referencias.md).

## 1. Recompensas e motivação interna

### O que a pesquisa diz
- **Deci, Koestner & Ryan (1999)**, meta-análise de 128 experimentos no *Psychological Bulletin*: recompensas **tangíveis e esperadas**, dadas por fazer, terminar ou atingir desempenho, **reduzem a motivação interna** para a atividade.
- A continuação de 2001 dos mesmos autores alerta que **até elogios podem controlar** quando a pessoa passa a agir para recebê-los.
- A crítica de Alfie Kohn vai além: qualquer consequência fabricada pelo adulto vira prêmio ou castigo. Por isso, "consequências lógicas" precisam ser **combinadas com a criança** e ter **relação real** com a ação.
- Na prática, mesmo professores Montessori misturam motivação interna e externa (tese de Gobbo). A evidência a favor do "zero recompensa" é fraca.

### Leitura de engenheiro
Não dá para eliminar os pontos: o briefing **pede** loja de trocas (C06) e pontos (P03).
A decisão é **mudar o que o ponto significa e para onde ele leva**:

| Risco da pesquisa | Regra no nosso app |
|---|---|
| Recompensa tangível e controladora | A loja só tem **experiências em família** (escolher o filme, cozinhar juntos), nunca objetos nem dinheiro. A recompensa é tempo junto, o que reforça o vínculo |
| Ponto como o objetivo em si | O foco da tela "Meu progresso" é **habilidade dominada**, não o saldo. Os pontos aparecem em segundo plano |
| Elogio controlador | Mensagens de **encorajamento descritivo** ("Você organizou a mochila sozinho, passo por passo"), não de avaliação ("Muito bem!") |
| Punição | Nada tira pontos. "Não fiz" vira "vamos tentar de novo", sem custo |
| Imposição do adulto | **Eu escolho (C03):** a criança decide a ordem ou escolhe 1 entre 3 opções |

## 2. Princípios Montessori que viram feature

Seleção da lista "42 formas de construir motivação interna", de Simone Davies (*The Montessori Notebook*):

| Princípio | Feature |
|---|---|
| Ambiente preparado para a criança ter sucesso | Uma atividade em destaque por vez (C01); etapas pequenas (C02) |
| Ritmo claro do dia, a criança sabe o que esperar | Linha do tempo manhã/tarde/noite (C01) |
| Liberdade de escolha dentro de limites seguros | Eu escolho (C03): os pais definem as opções, a criança escolhe |
| Processo acima do produto | O progresso mostra as etapas concluídas, não só "feito/não feito" |
| Encorajamento em vez de elogio | Textos de feedback descritivos (T11) |
| Controle do erro (a criança descobre e tenta de novo) | Estado "vamos tentar de novo", sem punição |
| Relação saudável com o fracasso; aprender a pedir ajuda | Botão "preciso de ajuda" (C07) que **nunca** pune |
| Desafios no nível certo; construir habilidades em degraus | Habilidades com níveis de domínio (C05) |
| Acordos feitos juntos | Recompensas e regras combinadas em família; a criança pode sugerir experiências para a loja |
| Tirar competição por adesivos e elogios | Sem ranking entre irmãos; o progresso é sempre individual |
| Ajudar a desenvolver as próprias rotinas | Autonomia crescente: com o tempo, as tarefas passam de "confirmação do responsável" para "auto" |

### Autonomia progressiva (resposta direta à dor D4)
O nível de confirmação (P03) não é fixo: quando a criança domina uma habilidade, o app
**sugere aos pais** baixar o nível de confirmação das tarefas dela, de `responsável`
para `auto`. A confiança vira conquista visível. Isso transforma a "dependência do lembrete"
em autonomia medida.

## 3. Faixa etária: 6 a 18 anos não é um público só

| Faixa | Necessidade | Como adaptamos |
|---|---|---|
| 6–9 (Fund. I) | Leitura em formação, pensamento concreto | Ícones e fotos grandes, áudio opcional, modo simples por padrão |
| 10–13 (Fund. II) | Mais autonomia, começa a agenda de provas | Linha do tempo completa, agenda escolar em destaque |
| 14–18 (Médio/técnico) | Rejeita visual infantil; quer controle | Tema "teen" mais sóbrio, o próprio adolescente sugere tarefas, foco em entregas e provas |

O tema por faixa etária é **uma variação de tokens** ([ADR-0008](adr/0008-preferencias-motor-de-tema.md)), não outro app.

## 4. Fontes para dislexia: o que a evidência diz

- **Meta-análise de 2026** (Azzarello et al., *Annals of Dyslexia*): fontes "para dislexia", como OpenDyslexic e Dyslexie, **não têm efeito consistente** na velocidade nem na precisão de leitura de crianças com dislexia. Só **algumas características tipográficas** ajudam.
- Estudos isolados chegaram a mostrar **piora** com OpenDyslexic em relação a Arial.
- A **Atkinson Hyperlegible** (Braille Institute) foi feita para **baixa visão**, não para dislexia.

### Decisão
O briefing exige a opção de fonte para dislexia (A03), e ela será oferecida. Mas o
**ganho real vem do espaçamento**, então a preferência "leitura facilitada" muda um
conjunto de tokens:
- família tipográfica (Atkinson Hyperlegible, Lexend ou OpenDyslexic, à escolha);
- **espaçamento entre letras, palavras e linhas maior**;
- linhas mais curtas e texto alinhado à esquerda, nunca justificado.

**Isso dá ótimo material para o vídeo:** "atendemos o requisito, e fomos além com base em evidência".

## 5. Acessibilidade técnica (WCAG 2.2)

| Requisito | Critério WCAG 2.2 | Regra de implementação |
|---|---|---|
| Áreas clicáveis ampliadas (T10) | 2.5.8 Tamanho do alvo (mínimo, AA): 24×24 px; 2.5.5 (AAA): 44×44 px | Alvos de **no mínimo 48×48 dp** (padrão Android), **64 dp** na área da criança |
| Contraste (A02, T09) | 1.4.3 (AA) 4,5:1; 1.4.6 (AAA) 7:1 | Tema padrão em AA; **alto contraste em AAA**, validado nos testes de tokens |
| Fonte escalável (A01) | 1.4.4 Redimensionar texto até 200% | 4 níveis × escala do sistema, com layout que não quebra |
| Espaçamento (T09) | 1.4.12 Espaçamento de texto | Tokens de espaçamento ([ADR-0008](adr/0008-preferencias-motor-de-tema.md)) |
| Movimento (A05, T13) | 2.3.3 Animação a partir de interações (AAA); `prefers-reduced-motion` | Porta `MotionService`, que respeita o sistema e a preferência |
| Temporizador (C02, C04) | 2.2.1 Tempo ajustável | O temporizador **nunca encerra** a tarefa; ele só mostra o tempo, e a criança pode pausar ou estender |
| Feedback (T11) | 4.1.3 Mensagens de status | Avisos anunciados ao leitor de tela (`accessibilityLiveRegion` / `aria-live`) |
| Não depender só da cor | 1.4.1 Uso de cor | Categoria = cor **+ ícone + texto** |
