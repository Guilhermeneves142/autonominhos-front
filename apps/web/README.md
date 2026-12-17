# apps/web — Autonominhos (Next.js)

Visão dos pais e da criança. Next.js 16 (App Router) + Tailwind v4 + shadcn (Base UI), no Design System "Caderno".

```bash
pnpm dev:web      # na raiz do monorepo → http://localhost:3000
```

- Rotas: `src/app/` (`/parents/*` responsáveis, `/child/*` criança, `/sign-up`, `/login`, `/profiles`).
- Componentes: `src/components/ui` (shadcn restilizado), `src/components/app` (do produto), `src/components/shells` (layouts).
- Tema: `src/app/globals.css` + `src/app/tokens.css` (**gerado** de `packages/tokens`, não editar).

Regras e visão geral: [CLAUDE.md](../../CLAUDE.md) · [Design System](../../docs/07-design-system.md).

## Ligar a Web à API

Copie `.env.example` para `.env.local`, suba o `autonominhos-back` (porta 3333, com `pnpm db:seed`) e rode `pnpm dev:web`.
Com a variável definida, login, agenda escolar e notificações usam a API; as demais telas seguem com os dados de demonstração.
Sem ela, tudo roda em modo demo.
