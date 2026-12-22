# ADR-0023 — Agente de voz autônomo em "Code Mode" (acessibilidade para pessoas cegas)

- **Status:** Proposta
- **Complementa:** [ADR-0019](0019-convencoes-da-api.md) (contrato da API), [ADR-0021](0021-login-tokens-e-user-info.md) (tokens e papéis) e [ADR-0008](0008-preferencias-motor-de-tema.md) (preferências de acessibilidade)
- **Requisitos:** acessibilidade para cegos e baixa visão (além de A01–A05)

## Contexto
Hoje a acessibilidade cobre fonte, contraste, modo simples e baixo estímulo (A01–A05). Falta o caso mais exigente:
**um responsável cego usar o sistema inteiro sem depender da tela**, por conversa em voz. O agente precisa consultar,
registrar e criar em **todos os endpoints** (a API tem hoje 34 operações, e cresce a cada módulo).

O jeito comum é dar uma *tool* por endpoint. Isso não escala bem aqui:
- 34+ definições de tool ocupam contexto em toda requisição e crescem com a API.
- Pedidos compostos ("marque as tarefas de hoje da Lia como feitas e diga quanto falta") exigem várias idas e vindas
  ao modelo. Em voz, cada ida é silêncio para o usuário.
- Resultados grandes (uma agenda de 31 dias) passam inteiros pelo modelo, só para serem resumidos.

## Decisão
Adotar o padrão **Code Mode** ([Cloudflare](https://blog.cloudflare.com/code-mode/),
[Anthropic](https://www.anthropic.com/engineering/code-execution-with-mcp)): o modelo **escreve código** contra uma API
tipada, o código roda num **sandbox**, e só o resultado volta ao modelo.

1. **Duas tools apenas**, independentes do tamanho da API:
   - `search_api(query)`: busca no catálogo de operações (derivado do `openapi.json`) e devolve assinatura e schemas só das
     operações pedidas.
   - `run_code(code)`: executa JavaScript no sandbox. O código chama `api.<operationId>({ path, query, body })` e devolve um
     valor pequeno (o que será falado).
2. **Sandbox QuickJS (WASM)** via `quickjs-emscripten`: sem `fetch`, `process`, `require` ou sistema de arquivos; limite
   de memória, de pilha e de tempo. A única saída para o mundo é a ponte `api.*`, implementada no host.
3. **Autenticação fica no host.** O token do usuário nunca entra no sandbox nem no contexto do modelo. A ponte injeta o
   `Authorization` e respeita o papel: o agente do aparelho da criança só alcança as rotas marcadas "também criança"
   (a API já recusa o resto com 403; a ponte recusa antes, por defesa em profundidade).
4. **Confirmação fora do modelo.** Operações de risco (`DELETE`, finalizar/aprovar tarefa, trocar pontos, mudar família)
   são classificadas pela política do host. Ao chegar uma, a ponte **pausa e pergunta ao usuário** pelo canal de voz
   ("Vou arquivar a tarefa Escovar os dentes. Confirma?"). Só um "sim" do usuário libera; o modelo não consegue
   confirmar por conta própria.
5. **Voz fica numa camada separada** (`VoiceIO`: ouvir, falar). O núcleo do agente fala texto; assim é testável sem
   microfone. Primeira implementação de voz: Web Speech API na Web (reconhecimento e síntese do navegador), trocável por
   STT/TTS de nuvem depois.
6. **Saída pensada para ouvido**: frases curtas, sem tabelas, sem markdown, números por extenso quando ajudar, no máximo
   três itens por vez (o agente oferece "quer ouvir o resto?"). Textos em pt-BR, tom gentil ([ADR-0010](0010-gamificacao-nao-punitiva.md)).

Local: `packages/voice-agent` (TypeScript puro, roda em Node). O agente roda **no servidor** porque usa a chave da API
do modelo; onde hospedar o endpoint (módulo do back ou rota da Web) fica para a Fase 2 do plano.

## Consequências
- ✅ Cobre todos os endpoints sem escrever uma tool por rota; rota nova no `openapi.json` já aparece para o agente.
- ✅ Menos tokens e menos idas ao modelo em pedidos compostos; resultado intermediário não passa pelo modelo.
- ✅ Segurança em camadas: sandbox sem rede, token só no host, papel checado na ponte e na API, confirmação por voz.
- ⚠️ Executa código gerado por IA. Mitigação: QuickJS isolado, limites de tempo/memória, ponte com allowlist, log de
  cada chamada (`method path status`) para auditoria.
- ⚠️ O modelo pode errar a chamada (campo inexistente). Mitigação: `search_api` devolve o schema exato e os erros da API
  voltam em `{ code, message }`, que o agente corrige sozinho (limite de tentativas).
- ⚠️ Reconhecimento de voz erra nomes próprios (Lia, Theo, Bia). Mitigação: o agente confirma o nome da criança em
  ações de escrita e usa a lista de crianças da família como vocabulário.
- ⚠️ Voz sozinha não substitui leitor de tela: a interface visual continua precisando de rótulos, foco e ordem corretos.
- ⚠️ Custo e latência de LLM a cada fala. Mitigação: modelo rápido para o laço, cache de prompt do catálogo.

## Alternativas descartadas
- **Uma tool por endpoint:** não escala, ver Contexto.
- **Texto para SQL direto no banco:** pula regras de negócio, papéis, família em toda tabela e a máquina de estados das
  ocorrências ([ADR-0020](0020-modelo-de-dados.md)). Toda ação passa pela API.
- **`vm` do Node:** não é fronteira de segurança.
