# 07 — Design System "Caderno"

O DS do app (Web dos pais + celular da criança). O nome vem da metáfora visual:
**um caderno de escola**. O fundo é papel quadriculado, os contornos são de caneta (a
"tinta" verde-escura), o destaque é marca-texto amarelo e as peças parecem carimbadas
no papel (sombra sólida deslocada, sem desfoque).

- Decisão registrada na [ADR-0016](adr/0016-design-system-caderno.md).
- Referência visual: [cutia.io](https://cutia.io). Usamos o estilo como inspiração. Nada da marca deles (logo, nome, ilustrações, textos) entra no app.
- Prints de todas as telas: `prints/` na raiz do repositório.

## 1. Princípios

1. **Calmo e legível antes de bonito.** O app é usado por crianças, inclusive neurodivergentes. Contraste alto, poucas cores por tela, nada piscando.
2. **Forma, não só cor.** Estado e significado sempre têm ícone + texto. Cor sozinha nunca carrega informação (WCAG 1.4.1).
3. **Uma ação principal por tela.** Ela é a única peça amarela (`highlight`) grande na tela.
4. **Toque generoso.** Alvos de no mínimo 48 pt para a criança e 44 pt para controles de apoio.
5. **A pessoa manda no visual.** As preferências de acessibilidade (A01–A05) reescrevem os tokens: fonte, contraste, espaçamento e movimento ([ADR-0008](adr/0008-preferencias-motor-de-tema.md)).

## 2. Fonte de verdade

```
packages/tokens/src/index.ts      ← único lugar onde um valor de cor/medida é escrito
├─ pnpm --filter @app/tokens build:css → apps/web/src/app/tokens.css  (variáveis CSS, gerado)
│                                        └─ importado por globals.css → Tailwind v4 / shadcn
└─ import direto                       → apps/mobile/src/lib/theme.tsx (React Native)
```

**Para mudar um token:** edite `packages/tokens/src/index.ts`, rode
`pnpm tokens` (atalho de `pnpm --filter @app/tokens build:css`) e depois `pnpm test`.
O teste falha se o `tokens.css` não bater com os tokens. Ele também falha se um
par de cores cair abaixo do contraste mínimo. **Nunca edite `tokens.css` à mão.**

**Guarda automática:** `pnpm check:ds` (`scripts/check-design-system.mjs`, roda dentro de
`pnpm lint`) varre `apps/*/src` e falha com:
- cor literal (hex, `rgb()`);
- cor da paleta padrão do Tailwind (`bg-blue-500`, `text-white`…);
- sombra com desfoque, `backdrop-blur`, `elevation`, ou gradiente;
- emoji;
- biblioteca de ícones que não seja Lucide, ou o Lucide errado para a plataforma;
- fonte fora do DS.

Exceção legítima: comentário `// ds-ok: <motivo>` na mesma linha.

**Marca:** `packages/tokens/brand/mark.svg` (broto em azulejo amarelo). Também é o favicon
da Web (`apps/web/src/app/icon.svg`) e a base dos ícones e do splash do app
(`apps/mobile/assets/images`).

## 3. Cor

### 3.1 Base

| Nome | Hex | Papel |
|---|---|---|
| Tinta (`ink`) | `#0c2b21` | Texto principal, contornos, sombra |
| Papel (`paper`) | `#f6f8f1` | Fundo da página |
| Branco | `#ffffff` | Cartões |
| Marca-texto (`highlight`) | `#ffe14a` | Ação principal, item ativo, destaque de título |
| Folha (`leaf`) | `#1e9e5a` | Feito, progresso, sucesso |
| Piscina (`pool`) | `#2b9bb8` | Foco do teclado, escola, informação |
| Laranja (`orange`) | `#ff7a2f` | Atenção, tempo acabando, alerta gentil |

### 3.2 Tokens semânticos (os que a UI usa)

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `background` | `#f6f8f1` | `#0b1a15` | Fundo da página (com a grade `grid`) |
| `foreground` | `#0c2b21` | `#eef4ea` | Texto |
| `card` | `#ffffff` | `#12261f` | Cartões, campos, botão outline |
| `ink` | `#0c2b21` | `#dfeadf` | **Contorno** de todo componente |
| `inkShadow` | `#0c2b21` | `#000000` | Cor da sombra carimbada |
| `highlight` | `#ffe14a` | `#ffe14a` | CTA, aba/nav ativa, `.mark` |
| `onHighlight` | `#0c2b21` | `#0c2b21` | Texto sobre `highlight`. **Fica escuro em todos os temas.** |
| `highlightSoft` | `#fff3b8` | `#3a3412` | Seleção, "aguardando", dica |
| `leaf` / `leafSoft` | `#1e9e5a` / `#d7efe0` | `#5fd394` / `#173a2a` | Feito, progresso |
| `pool` / `poolSoft` | `#2b9bb8` / `#d5edf3` | `#6cc9e0` / `#12333d` | Escola, informação |
| `orange` / `orangeSoft` | `#ff7a2f` / `#ffe3cf` | `#ff9a6b` / `#3d2416` | Atenção, contagem |
| `lilacSoft` | `#e6e0f8` | `#2a2442` | Noite, tom extra de ícone |
| `mutedForeground` | `#4f6259` | `#a9bcb2` | Texto secundário |
| `muted` | `#eceff0` | `#1a2e27` | Fundos neutros, hover |
| `border` | tinta 16% | tinta 18% | Só divisórias discretas (linhas de tabela, separadores) |
| `ring` | `#2b9bb8` | `#6cc9e0` | Anel de foco |
| `scrim` | tinta 45% | preto 65% | Véu atrás de diálogo e folha (sem desfoque) |
| `sun` / `sky` / `night` | soft amarelo / azul / lilás | — | Fundo dos períodos manhã / tarde / noite |

Alto contraste (A02) sobrescreve estes tokens: preto e branco puros, contorno de 3 px
e sombra amarela no escuro. Os valores estão em `contrastLight` e `contrastDark`.

### 3.3 Regras

- **Contorno é `ink`, não `border`.** `border` é só para divisórias discretas.
- **Texto sobre amarelo é sempre `onHighlight`.** No escuro, `ink` e `foreground` ficam claros e somem no amarelo. Foi um bug real, por isso essa regra existe.
- **Dentro de algo amarelo, peça com fundo `card` declara `text-foreground`** (senão herda `onHighlight` e some no escuro).
- **Tons de ícone** (`IconTile`): `yellow`, `green`, `blue`, `orange` e `lilac` usam as versões `*Soft`. Quando não se passa o tom, `toneFor(nome)` escolhe um tom estável pelo nome. Tom é decoração; o texto ao lado leva o significado.
- **Cor da criança** (`Child.color`) só aparece no fundo do avatar, misturada a 30% sobre o cartão. Nunca como cor de texto. As opções ficam em `childColors` (`@app/tokens`).

Contrastes verificados no teste do pacote: texto no papel ≥ 7:1, texto secundário ≥ 4.5:1, texto no marca-texto ≥ 7:1, contorno ≥ 3:1; alto contraste ≥ 7:1 em tudo.

## 4. Tipografia

| Papel | Fonte | Peso | Onde |
|---|---|---|---|
| Display | **Bricolage Grotesque** | 800 | h1–h4, títulos de cartão, rótulo de botão no celular |
| Texto | **Instrument Sans** | 400 / 700 | Texto corrido, rótulos, botões da Web |
| Mono | **JetBrains Mono** | 700 | Eyebrows, horários, pontos, contadores, timer |

Na Web as fontes vêm de `next/font` (`layout.tsx`). No celular vêm de `@expo-google-fonts/*`
(`_layout.tsx`); se alguma não carregar, o app usa a fonte do sistema.

**Escala** (px; no celular multiplicada pelo nível de fonte A01):
`hero 72 · display 30 · title 24 · heading 20 · body 17 · small 14 · caption 12`.

- **Eyebrow:** mono, 12 px, caixa alta, espaçamento 0.08em. Fica acima do título e diz o contexto ("NA ESCOLA · 14:00", "EU ESCOLHO").
- **Marca-texto (`.mark` / `Txt` com fundo `highlight`):** uma palavra ou expressão por título, no máximo. Ex.: "Boa tarde, **Lia!**".
- **Fonte de leitura (A03):** se a família escolhe Atkinson, Lexend ou OpenDyslexic, ela substitui **as três** fontes da marca, inclusive nos títulos.
- Títulos com tracking levemente negativo (−0.01em); texto com altura de linha 1.3 (1.6–1.8 com espaçamento extra).

## 5. Forma

| Token | Valor | Uso |
|---|---|---|
| `border.default` | 2 px | Contorno de todo componente interativo e cartão |
| `border.highContrast` | 3 px | Com alto contraste |
| `radius.pill` | 999 | Botões, chips, campos de texto, selos |
| `radius.lg` (base) | 16 px | Ícones pequenos, campos de seleção |
| `radius.xl`–`3xl` | 22–35 px | Cartões (24 px no celular) |
| `relief.sm/md/lg/xl` | 2 / 3 / 4 / 6 px | Sombra carimbada: chip / botão / cartão / destaque |

**Sombra carimbada:** `box-shadow: Npx Npx 0 0 var(--ink-shadow)`. Não há sombra com desfoque no DS.
- Botão: 3 px; no hover sobe 1 px (4 px de sombra); ao apertar afunda (1 px).
- Cartão: 4 px. O cartão principal da tela (o "Agora", a fila de confirmação): 5–6 px.
- Itens desabilitados, concluídos ou secundários: sem sombra.

**Fundo:** papel quadriculado com grade de 24 px na cor `grid`. A grade some no alto contraste.

**Hachurado** (utility `hatch`): listras diagonais para espaço reservado, como a foto de evidência simulada.

## 6. Espaço e toque

- Grade de 4 px: `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48`.
- Página: margem de 16–20 px no celular e 24–40 px na Web. Largura máxima da área da criança: 720 px no app, 768 px na Web.
- Entre cartões: 16 px. Dentro do cartão: 16–20 px.
- Toque: **48 pt** em tudo que a criança usa; 44 pt em controles de apoio (setas de ordem, fechar).

## 7. Iconografia

- Biblioteca: **[Lucide](https://lucide.dev)** (`lucide-react` na Web, `lucide-react-native` no celular). **Sem emoji** na interface.
- Traço 2.2, ponta arredondada. Tamanhos: 16 (inline), 20–24 (botão), 26–34 (azulejo), 56 (destaque).
- Os dados guardam o **nome** do ícone (`IconName` em `packages/domain/src/icons.ts`). Cada app mapeia nome → componente em `components/(app/)icon.tsx`. Para um ícone novo, adicione o nome em `ICON_NAMES` e nos dois mapas.
- Ícone é decorativo (`aria-hidden` / `importantForAccessibility="no"`). O texto ao lado ou o `accessibilityLabel` do controle diz o que é.
- **Azulejo (`IconTile`):** ícone dentro de um quadrado arredondado com contorno em tinta e fundo de tom suave. É a peça básica para tarefas, experiências, habilidades e conquistas. Tamanhos `sm 40 · md 52 · lg 68 · xl 112`.
- Avatares das crianças são bichos do Lucide (`CHILD_AVATARS`: Cat, Turtle, Bird, Rabbit…). Responsáveis usam a inicial do nome.

## 8. Movimento

- Durações: 150 ms (hover/press), 240 ms (troca de tela), 480 ms (celebração `pop-in`).
- Movimento sempre curto e com propósito: afundar o botão, confete ao concluir, troca de aba.
- **Reduzir movimento (A05)**, pela preferência ou pelo sistema: toda animação vai a ~0 ms e o confete não aparece.
- O timer nunca pisca nem acelera. No fim fica laranja e diz "termine com calma" ([ADR-0010](adr/0010-gamificacao-nao-punitiva.md)).

## 9. Componentes

| Componente | Web | Celular | Notas |
|---|---|---|---|
| Botão | `ui/button.tsx` | `components/ui.tsx` `Button` | Pílula, contorno 2 px, sombra 3 px. Variantes: `default` (amarelo, ação principal), `outline` (branco), `dark` (tinta), `secondary`/`soft` (verde suave), `ghost`, `destructive` (laranja suave). Tamanhos até `xl` (64–72 px) para a criança |
| Botão de ícone | `Button size="icon*"` | `IconButton` | Redondo, sempre com rótulo acessível |
| Cartão | `ui/card.tsx` | `Card` | Contorno + sombra 4 px. Tons `secondary`, `accent`, `success`, `highlight`, `orange`, `lilac`; `flat` (sem sombra) e `dashed` (escolha/sugestão) |
| Selo / pílula | `ui/badge.tsx` | `Pill` | Pílula com contorno; amarelo por padrão |
| Eyebrow | utilitário `eyebrow` | `Eyebrow` | Mono caixa alta |
| Marca-texto | utilitário `mark` | `Txt` com `backgroundColor: highlight` | 1 por título |
| Azulejo de ícone | `app/icon.tsx` `IconTile` | `components/icon.tsx` `IconTile` | — |
| Avatar | `app/bits.tsx` `ChildAvatar`, `GuardianAvatar` | `components/child-avatar.tsx` | — |
| Escolha de avatar | `app/avatar-picker.tsx` `AvatarPicker` | — | `radiogroup` com o nome do bicho em pt-BR; alvo de 48 px |
| Filtro por filho | `app/bits.tsx` `ChildFilter` | — | Chips com `aria-pressed` |
| Opções em cartão | `app/option-cards.tsx` | Abas de período em "Meu dia" | Selecionado = contorno + `highlightSoft` + sombra + check |
| Timer visual | `app/visual-timer.tsx` | `components/visual-timer.tsx` | Anel (verde → laranja nos 20% finais); `controls={false}` antes de começar |
| Abas | `ui/tabs.tsx` | barra de abas em `(tabs)/_layout.tsx` | Ativa = pílula amarela com contorno |
| Diálogo / folha | `ui/dialog.tsx`, `ui/sheet.tsx` | `components/sheet.tsx`, `pin-modal.tsx` | Contorno em tinta; sombra 6 px no PIN |
| Campos | `ui/input`, `textarea`, `select`, `switch`, `checkbox` | `TextInput` em pílula | Contorno `ink`, foco com anel `ring` |
| Barra de progresso | `ui/progress.tsx` | `Bar` | Trilho branco com contorno; preenchimento `leaf` |
| Status da tarefa | `app/bits.tsx` `StatusBadge` | — | Ícone + texto, nunca só cor |
| Logo | `app/logo.tsx` | cabeçalho de "Quem vai usar?" | Broto (`Sprout`) em azulejo amarelo + "Autonominhos" |
| Aviso (toast) | `ui/sonner.tsx` | `announce()` (leitor de tela) | Cartão com contorno e sombra 4 px; ícone colorido por tipo |

**Composições recorrentes:**
- **Cartão "Agora"** (criança): eyebrow em pílula amarela, azulejo `xl`, título display, horário em mono e botão `xl` amarelo. É a única coisa amarela grande da tela.
- **Linha de tarefa:** azulejo `md` + título + linha mono (horário · status) + ações à direita (setas de ordem ou check verde).
- **CTA de fila** (pais): cartão amarelo com contador em quadrado branco e seta.

## 10. Temas e preferências

| Preferência | Efeito nos tokens |
|---|---|
| A01 tamanho de fonte | `--font-scale` na Web; `fontScale` × `typeScale` no celular |
| A02 alto contraste | `contrastLight` / `contrastDark`, contorno 3 px, grade some, anel de foco de 3 px |
| A03 fonte de leitura | Atkinson / Lexend / OpenDyslexic substituem as três fontes da marca |
| A04 espaçamento extra | letter-spacing 0.06em, word-spacing 0.16em, line-height 1.8 (WCAG 1.4.12) |
| A05 reduzir movimento | animações a ~0 ms |
| Tema escuro | paleta `dark` (por criança, no celular; por pessoa, na Web) |
| Modo simples ([ADR-0009](adr/0009-modo-simples-baixo-estimulo.md)) | layout, não token: uma coisa por vez, sem conquistas nem listas extras |

## 11. Voz

- Português do Brasil, segunda pessoa, frases curtas. Para a criança: "Você terminou!", "Escolha uma. Você decide!".
- Encoraja o esforço e não pune: "Faltam 105 pontos — você chega lá!", "Pedir ajuda é coisa de quem está aprendendo" ([ADR-0010](adr/0010-gamificacao-nao-punitiva.md)).
- Números em mono; datas relativas ("amanhã", "em 2 dias").

## 12. Faça / não faça

| Faça | Não faça |
|---|---|
| Uma peça amarela de destaque por tela | Vários botões amarelos competindo |
| Contorno `ink` + sombra carimbada | Sombra com desfoque, gradiente, vidro |
| Ícone Lucide + texto | Emoji, ou ícone sem rótulo acessível |
| `onHighlight` em texto sobre amarelo | `ink` ou `foreground` sobre amarelo |
| Valores vindos de `@app/tokens` | Hex solto em componente (exceção: branco do check sobre `leaf`) |
| Mono para números e horários | Mono em parágrafos |
| Cor + ícone + texto para estado | Só cor para dizer "feito" / "atrasado" |

## 13. Receitas (para pessoas e agentes)

**Tela nova na Web (pais)**
1. Crie `apps/web/src/app/parents/<rota>/page.tsx`. O layout `parents/layout.tsx` já põe o menu lateral.
2. Comece com `<PageHeader eyebrow="…" title="…" description="…" actions={…} />` (`components/app/bits.tsx`).
3. Conteúdo em `Card` (`components/ui/card.tsx`). Listas: linha com `IconTile` + texto + ações.
4. Uma ação principal: `<Button>` (variante padrão, amarela). As outras: `variant="outline"` ou `"ghost"`.
5. Adicione o item no menu de `components/shells/parent-shell.tsx`, com ícone Lucide.

**Tela nova no app (criança)**
1. Crie `apps/mobile/src/app/child/(tabs)/<rota>.tsx` (aba) ou `child/<rota>.tsx` (empilhada).
2. Estrutura: `<Screen>` → `<ChildHeader />` → título `<Txt variant="display">` com no máximo um trecho marca-texto → `Card`s.
3. Botões `Button` (`size="xl"` para a ação principal da criança), ícones via `icon={IconeLucide}`.
4. Cores só de `const t = useTheme()`; sombras só `t.relief(n)`.
5. Aba nova: registre em `(tabs)/_layout.tsx` com ícone Lucide.

**Ícone novo para dados** (tarefa, experiência, habilidade)
1. Acrescente o nome Lucide (PascalCase) em `ICON_NAMES` (`packages/domain/src/icons.ts`) e, se fizer sentido, em `TASK_ICON_CHOICES` ou `IDEA_ICON_CHOICES`.
2. Importe e registre no mapa `ICONS` de `apps/web/src/components/app/icon.tsx` **e** de `apps/mobile/src/components/icon.tsx`. O `tsc` acusa se faltar em algum dos dois.

**Cor ou medida nova**
1. Adicione em `packages/tokens/src/index.ts` (nos temas `light` **e** `dark`; e em `contrastLight`/`contrastDark` se mudar no alto contraste).
2. `pnpm tokens`. Na Web, exponha no `@theme inline` do `globals.css` (`--color-<nome>: var(--<nome>);`) para virar classe.
3. `pnpm test` (sincronia e contraste) e documente na seção 3.

**Componente novo**
1. Procure antes em `components/ui`, `components/app` (Web) e `components/ui.tsx` (mobile). Prefira uma variante nova a um componente novo.
2. Se precisar criar: contorno `border-2 border-ink`, sombra carimbada, raio do DS, alvo ≥ 48 pt, rótulo acessível.
3. Registre na tabela da seção 9.
