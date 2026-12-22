# Servidor do agente

Conversa com o modelo (Claude) e chama a API do Autonominhos em nome do responsável
([ADR-0023](../../docs/adr/0023-agente-de-voz-code-mode.md)).

```bash
pnpm --filter @app/voice-agent serve   # local, lê .env se existir
pnpm --filter @app/voice-agent start   # hospedado, só variáveis do ambiente
```

## Variáveis

| Variável | Para quê | Padrão |
|---|---|---|
| `API_URL` | Endereço da API. O contrato é lido de `API_URL/docs-json` | `http://localhost:3333` |
| `CORS_ORIGINS` | Endereços da Web autorizados, separados por vírgula | `http://localhost:3000` |
| `PORT` | Porta | `3334` |
| `OPENAPI_PATH` | Ler o contrato de um arquivo em vez da API | vazio |
| `ANTHROPIC_API_KEY` | Chave usada por famílias sem chave salva. **Não defina em produção**: qualquer família cadastrada gastaria a sua | vazio |

## Ao hospedar

- **Uma instância só, sempre ligada:** as conversas e as confirmações pendentes ficam na memória. Não serve para função serverless.
- **HTTPS:** o microfone e a fala do navegador exigem, e a Web publicada não chama servidor sem.
- Na Web, defina `NEXT_PUBLIC_AGENT_URL` com o endereço público do agente e faça um novo build.
- `GET /health` responde `{"status":"ok"}`.
- A imagem é construída a partir da raiz: `docker build -f packages/voice-agent/Dockerfile .`
