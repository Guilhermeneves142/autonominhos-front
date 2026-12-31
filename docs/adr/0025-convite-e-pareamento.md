# ADR-0025 — Convite por link e pareamento por código

- **Status:** Aceita
- **Complementa:** [ADR-0005](0005-personas-e-sessao-crianca.md) (sessão da criança) e [ADR-0021](0021-login-tokens-e-user-info.md) (login devolve só tokens)
- **Requisitos:** P05, P06, A01–A05

## Contexto
A família precisa trazer outro responsável e ligar o aparelho da criança sem que ela tenha e-mail ou senha.
O protótipo dizia "a pessoa recebe um e-mail", mas não há serviço de envio, e contratar um só para isso não cabe no hackathon.

## Decisão

### Convite de responsável
- `POST /invites { email }` devolve um **token uma única vez**; o app monta o link `/invite#<token>` e quem convidou envia por onde quiser.
  O token vai **depois do `#`**, parte da URL que o navegador não manda a servidor nenhum, e segue no corpo das chamadas.
- Vale **7 dias** e para uma pessoa. Convidar o mesmo e-mail de novo cancela o link anterior.
- Quem aceita (`POST /invites/accept`) cria nome e senha; o e-mail é sempre o do convite. Um e-mail pertence a uma família só.

### Pareamento do aparelho da criança
- `POST /device-pairings { childId }` gera um **código de 6 dígitos**, de uso único, válido por **10 minutos**. Um código em aberto por criança.
- O aparelho troca o código por uma sessão `role=child` em `POST /device-pairings/claim`. São poucos dígitos numa rota aberta:
  **10 erros em 10 minutos** do mesmo endereço bloqueiam novas tentativas (429). A tentativa conta antes de conferir o código,
  para uma rajada simultânea não passar do limite.
- A entrada do aparelho aparece no histórico da família, sem responsável: quem digitou o código foi o aparelho.
- `DELETE /device-pairings/:id` desconecta: a requisição seguinte do aparelho já é recusada. A Web confere a cada 30 s.

### Nos dois
- O banco guarda só o hash. Vencido, usado, cancelado ou inexistente responde igual (404).
- O uso é uma escrita condicional: de dois aparelhos (ou duas pessoas) ao mesmo tempo, um só entra.

### Na Web
- A API é a fonte da conta. O `@app/store` guarda uma cópia, para a tela abrir com o tema certo e para as telas ainda sem API
  verem a família real (`adoptAccount`, em `@app/domain`). Só a família do seed herda os dados de demonstração; as outras começam vazias.
- Os dados locais de uma conta real passam de um dia para o outro (`startNewDay`); os da demonstração recomeçam. Sair da conta ou
  desconectar o aparelho da criança apaga tudo do navegador.

## Consequências
- ✅ Funciona sem serviço de e-mail; ligar um depois só muda quem envia o link.
- ✅ A criança entra sem senha e a família tira o acesso quando quiser.
- ⚠️ Quem tiver o link do convite entra na família: por isso ele vence, vale uma vez e pode ser cancelado.
- ⚠️ O limite de tentativas fica na memória de uma instância. Com várias, ou atrás de um proxy, precisa de contador compartilhado e do IP real.
- ⚠️ `adoptAccount` é uma ponte: sai quando tarefas, pontos e recompensas vierem da API.
