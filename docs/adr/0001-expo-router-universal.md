# ADR-0001 — App universal com Expo Router (Web + iOS + Android)

- **Status:** Substituída pela [ADR-0015](0015-nextjs-web-expo-mobile.md)
- **Requisitos:** T03, T04, T08, E01

## Contexto
O briefing pede uma versão Web (React, Angular ou Next.js) e uma Mobile (Flutter ou React
Native) com **coerência visual e cognitiva** entre elas. O grupo é pequeno e o prazo é de
hackathon. Escrever duas interfaces dobra o trabalho e tende a fazer as duas versões
divergirem.

## Opções avaliadas
| Opção | Prós | Contras |
|---|---|---|
| **Expo + Expo Router (universal)** | Um código, uma estrutura de rotas, um design system; acessibilidade nativa (as props viram ARIA na Web); a escala de fonte do sistema já vem pronta | Na Web a aparência é de app, não de site; algumas bibliotecas só funcionam no celular |
| Solito (Next.js + Expo) | Mostra Next.js explicitamente | Duas configurações de rotas e de build; mais integração |
| Flutter (Mobile + Web) | Interface idêntica | Flutter não está na lista de tecnologias Web do briefing; acessibilidade Web fraca; o grupo vem de React |
| Next.js + React Native separados | Cada um no seu melhor | Duplica as telas e quebra a coerência (T04) |

## Decisão
Um único app **Expo Router** gerando iOS, Android e Web (via react-native-web).

## Consequências
- ✅ A coerência Web/Mobile vem por construção (T04). A Web é React (T08) e o Mobile é React Native (T03).
- ✅ O app inteiro fica atrás de login, então SSR/SEO (o ponto forte do Next.js) não traz ganho.
- ⚠️ Bibliotecas só nativas precisam de alternativa Web (ex.: push → caixa de entrada no app; ver [ADR-0012](0012-notificacoes.md)).
- ⚠️ Layouts precisam ser responsivos: os pais tendem a usar a Web no computador, a criança o celular ou tablet.
- 🔁 Como domínio e casos de uso ficam em pacotes ([ADR-0003](0003-clean-architecture.md)), dá para adicionar um Next.js depois sem reescrever regra de negócio.
