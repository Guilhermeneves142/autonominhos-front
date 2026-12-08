# apps/mobile — Autonominhos (Expo)

Visão da criança no celular. Expo SDK 58 + Expo Router, no Design System "Caderno".

```bash
pnpm dev:mobile   # na raiz do monorepo; tecla w abre no navegador, ou leia o QR no Expo Go
```

- Rotas: `src/app/` (`index` = "Quem vai usar?", `crianca/(tabs)` = Meu dia / Progresso / Loja, `crianca/tarefa/[id]`).
- UI: `src/components/ui.tsx`, `src/components/icon.tsx`; tema em `src/lib/theme.tsx` (valores de `@app/tokens`).
- PIN da demo para sair do modo criança: `1234`.

Regras e visão geral: [CLAUDE.md](../../CLAUDE.md) · [Design System](../../docs/07-design-system.md).
