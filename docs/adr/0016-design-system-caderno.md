# ADR-0016 — Design System "Caderno" com tokens compartilhados

- **Status:** Aceita
- **Complementa:** [ADR-0008](0008-preferencias-motor-de-tema.md), [ADR-0015](0015-nextjs-web-expo-mobile.md)
- **Requisitos:** T04 (coerência Web/Mobile), A01–A05, C01

## Contexto
O primeiro protótipo usava o tema padrão do shadcn (índigo) e emoji como ícones. O grupo
comparou esse visual com um segundo, inspirado no [cutia.io](https://cutia.io): papel
quadriculado, contorno em tinta, sombra sólida e marca-texto amarelo. **O grupo escolheu o segundo.**

Dois problemas apareceram no caminho:
- Os emoji mudam de desenho entre sistemas, não aceitam cor do tema e são lidos de forma imprevisível por leitores de tela.
- A Web (`globals.css`) e o celular (`theme.tsx`) tinham cada um sua cópia das cores, e os valores já tinham começado a divergir. A ADR-0015 tinha deixado isso como risco.

## Decisão
1. **Linguagem visual "Caderno"**, documentada em [docs/07-design-system.md](../07-design-system.md):
   - fundo papel com grade de 24 px;
   - contorno de 2 px em tinta `#0c2b21`;
   - sombra carimbada sem desfoque;
   - marca-texto `#ffe14a` só na ação principal;
   - fontes Bricolage Grotesque, Instrument Sans e JetBrains Mono.
   Do cutia.io usamos só o estilo; nenhum elemento da marca deles.
2. **Ícones Lucide** nos dois apps, sem emoji. O domínio guarda o nome do ícone (`IconName`) e cada app mapeia nome → componente.
3. **Pacote `@app/tokens`** (`packages/tokens`) como fonte única de cores, fontes, escala de tipo, raios, contorno, sombra, espaço, toque e movimento:
   - **Web:** um gerador escreve `apps/web/src/app/tokens.css`, que o `globals.css` importa (Tailwind v4 + shadcn continuam lendo variáveis CSS).
   - **Celular:** `theme.tsx` importa `paletteFor()`, `fonts`, `typeScale` etc. direto.
   - **Teste (Vitest):** falha se o CSS gerado estiver desatualizado e verifica os contrastes mínimos (texto ≥ 7:1 no papel, secundário ≥ 4.5:1, alto contraste ≥ 7:1).

## Alternativas consideradas
- **Manter o tema padrão do shadcn:** genérico e sem personalidade para o público infantil. Descartada.
- **NativeWind + react-native-reusables no celular** (sugestão da ADR-0015): reaproveitaria as classes, mas adiciona um compilador ao Metro na reta final do hackathon. Fica para depois; os tokens já servem de base para ela.
- **Style Dictionary:** resolve o mesmo problema com mais configuração. Para 2 plataformas e ~50 tokens, um arquivo TS e um gerador de 10 linhas bastam.

## Consequências
- ✅ Web e celular saem dos mesmos valores; mudar um token é editar um arquivo e rodar `build:css`.
- ✅ O contraste vira teste automatizado, não revisão manual.
- ✅ Ícones nítidos em qualquer tamanho e cor, e escondidos do leitor de tela (o texto carrega o significado).
- ⚠️ `tokens.css` é gerado e versionado. Quem editar à mão terá a mudança apagada e o teste vai falhar.
- ⚠️ Componentes ainda são duplicados (shadcn na Web, kit próprio no celular). O que é compartilhado são os tokens e as regras.
