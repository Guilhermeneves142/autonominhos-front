# ADR-0005 — Duas personas num app; sessão da criança

- **Status:** Aceita
- **Requisitos:** "o cadastro e o login inicial são feitos por um responsável", P06, C01–C07

## Contexto
Há duas personas com necessidades opostas: o **responsável** (gestão, densidade de
informação, uso rápido) e a **criança** (uma coisa por vez, ícones grandes, sem e-mail).
Os concorrentes resolvem de formas diferentes: Joon usa **dois apps**; KidKarma faz a
criança entrar por **QR code**; SmartChores protege o modo pais com **PIN**.

## Decisão
1. **Um app, dois grupos de rotas:** `(guardian)` e `(child)`. O `_layout` raiz redireciona conforme o tipo de sessão.
2. **A criança não tem conta própria no Auth.** Existem duas formas de entrar:
   - **Aparelho compartilhado:** o responsável logado escolhe o perfil (estilo Netflix). Para voltar à área dos pais, pede o **PIN do adulto** (guardado como hash).
   - **Aparelho da criança:** o responsável gera um **código ou QR de pareamento** de uso único e curta validade. O aparelho recebe uma sessão restrita (token com `role=child` e `child_id`), que só alcança as RPCs e linhas daquela criança.
3. A área da criança **nunca** mostra configurações, CRUD nem dados de irmãos.

## Consequências
- ✅ Cumpre "cadastro e login feitos pelo responsável".
- ✅ Funciona no tablet da família e no celular do adolescente.
- ✅ Os pais podem revogar um aparelho pareado.
- ⚠️ A sessão restrita da criança exige cuidado no RLS (claim `child_id`) e testes de segurança específicos.
