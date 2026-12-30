# apps/web — Autonominhos (Next.js)

Visão dos pais e da criança. Next.js 16 (App Router) + Tailwind v4 + shadcn (Base UI), no Design System "Caderno".

```bash
pnpm dev:web      # na raiz do monorepo → http://localhost:3000
```

- Rotas: `src/app/` (`/parents/*` responsáveis, `/child/*` criança, `/sign-up`, `/login`, `/invite` convite, `/profiles` aparelho da família, `/pair` aparelho da criança).
- Componentes: `src/components/ui` (shadcn restilizado), `src/components/app` (do produto), `src/components/shells` (layouts).
- Tema: `src/app/globals.css` + `src/app/tokens.css` (**gerado** de `packages/tokens`, não editar).

Regras e visão geral: [CLAUDE.md](../../CLAUDE.md) · [Design System](../../docs/07-design-system.md).

## Ligar a Web à API

Copie `.env.example` para `.env.local`, suba o `autonominhos-back` (porta 3333, com `pnpm db:seed`) e rode `pnpm dev:web`.
Com a variável definida, login, cadastro, convite, família, aparelhos, preferências, agenda escolar, notificações,
painel da semana, fila de confirmação, recompensas, loja e progresso usam a API;
as demais telas seguem com dados locais: os de demonstração na família do seed, vazias nas outras ([ADR-0025](../../docs/adr/0025-convite-e-pareamento.md)).
Sem ela, tudo roda em modo demo.

**Testar o pareamento numa máquina só:** as abas do mesmo endereço dividem a sessão. Acrescente `http://tablet.localhost:3000`
ao `CORS_ORIGINS` do back, deixe os pais em `localhost:3000` e abra o aparelho da criança em `tablet.localhost:3000/pair`.
