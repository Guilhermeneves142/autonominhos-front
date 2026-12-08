# ADR-0015 — Next.js na Web + Expo no Mobile (substitui a ADR-0001)

- **Status:** Aceita
- **Substitui:** [ADR-0001](0001-expo-router-universal.md)
- **Requisitos:** T03, T04, T08, E01

## Contexto
O grupo decidiu usar **Next.js** na Web (opção citada no briefing) e **Expo / React Native**
no Mobile, em vez de um único app universal. Motivos: o time domina Next.js, quer usar o
ecossistema **shadcn/ui** (Tailwind + Base UI) na Web e apresentar a Web com cara de
aplicação web de verdade (teclado, leitor de tela, layout de desktop para os pais).

## Decisão
- `apps/web`: **Next.js 16 (App Router) + Tailwind v4 + shadcn/ui** (estilo base-nova, Base UI).
- `apps/mobile`: **Expo SDK 58 + Expo Router**.
- `packages/domain` (`@app/domain`): tipos, regras (máquina de estados da tarefa, saldo do
  ledger, maestria, timeline), textos de UX e dados de exemplo — **compartilhado pelos dois
  apps**. É TypeScript puro e testado com Vitest.
- `packages/store` (`@app/store`): store Zustand + seletores (hooks) usados **pelos dois apps**;
  cada plataforma injeta sua persistência (`localStorage` na Web, `expo-sqlite/kv-store` no celular).
- O protótipo roda **sem backend**: um store Zustand persistido no `localStorage`
  substitui o Supabase ([ADR-0004](0004-supabase-baas.md)) até a integração.

## Consequências
- ✅ A regra de negócio continua em um só lugar (ADR-0003); só a camada de UI é duplicada.
- ✅ shadcn dá componentes acessíveis prontos (foco, ARIA, teclado) para a visão dos pais.
- ⚠️ A coerência visual Web/Mobile (T04) deixa de vir "de graça": precisa de **tokens
  compartilhados** (cores, raios, escala de fonte, níveis A01–A05). Caminho sugerido:
  extrair os tokens de `apps/web/src/app/globals.css` para um pacote e usar NativeWind +
  react-native-reusables (port do shadcn para RN) no Mobile.
- ⚠️ Duas pipelines de build (Vercel para Web, EAS para Mobile).
- 🔁 Mobile prioriza a **visão da criança** (tablet/celular); a Web prioriza a dos pais,
  mas as duas visões existem nas duas plataformas.
