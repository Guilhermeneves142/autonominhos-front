# apps/mobile — Claude

Siga primeiro o [CLAUDE.md da raiz](../../CLAUDE.md) (regras do projeto e do Design System "Caderno").

App Expo SDK 58 / React Native (visão da criança). Priorize padrões mobile, desempenho e Web + iOS + Android.

- UI: `src/components/ui.tsx` (`Txt`, `Button`, `Card`, `Pill`, `Eyebrow`, `IconButton`) e
  `src/components/icon.tsx` (`AppIcon`, `IconTile`); tema em `src/lib/theme.tsx` (`useTheme()`), valores de `@app/tokens`.
- Rotas com **Expo Router** em `src/app/` (cada arquivo é uma tela, `_layout.tsx` define navegadores).
  Importe `Link`, `router`, `useLocalSearchParams` de `expo-router`.

## O Expo mudou — não confie na memória

Cada SDK traz quebras. Antes de usar uma API do Expo, EAS ou React Native:

1. Veja a versão major de `expo` no `package.json`.
2. Consulte a documentação daquela versão: `https://docs.expo.dev/versions/v<major>.0.0/`.
3. Para o resto, comece por https://docs.expo.dev/llms.txt.

## Comandos

```bash
npx expo install <pkg>   # SEMPRE para dependência nova (resolve versão do SDK); o gerenciador é pnpm
npx expo start           # servidor de desenvolvimento (ou pnpm dev:mobile na raiz)
npx tsc --noEmit         # typecheck
npx expo-doctor          # diagnóstico de dependências e configuração
```

## Regras

- `ios/` e `android/` são gerados (Continuous Native Generation): nunca crie nem edite à mão; configure em `app.json` e config plugins.
- Biblioteca com código nativo fora do Expo Go exige development build (`npx expo run:ios|android` ou `eas build --profile development`).
- Prefira módulos do Expo a bibliotecas de terceiros.
- Depois de adicionar um pacote do workspace (`@app/*`), reinicie o Metro.
