// Endpoint do agente (Fase 2): servidor HTTP mínimo, separado do back e da Web.
// A chave do modelo é da família: fica cifrada no back (GET /agent/credentials, com o token do responsável).
// Sem chave salva, vale ANTHROPIC_API_KEY do ambiente. O navegador só manda a fala e recebe texto.
//
//   POST /sessions               { accessToken, refreshToken? }  -> { sessionId, userName, role }
//   POST /sessions/:id/say       { text, accessToken? }         -> { type: 'reply'|'confirm'|'error', ... }
//   POST /sessions/:id/answer    { confirm, accessToken? }      -> idem (retoma o turno que pediu confirmação)
//   DELETE /sessions/:id
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import Anthropic from '@anthropic-ai/sdk';
import { VoiceAgent } from './agent';
import { identify, sessionFromTokens } from './auth';
import { buildCatalog } from './catalog';
import { Conversation } from './conversation';

const API = process.env.API_URL ?? 'http://localhost:3333';
const PORT = Number(process.env.PORT ?? 3334);
const ORIGINS = (process.env.CORS_ORIGINS ?? 'http://localhost:3000').split(',');
const TTL_MS = 30 * 60_000;
const catalog = buildCatalog(await loadSpec());

/**
 * O contrato vem da própria API (/docs-json): assim o agente roda sem o repositório do back ao lado e
 * enxerga as rotas que a API no ar tem de verdade. `OPENAPI_PATH` troca por um arquivo.
 */
async function loadSpec(): Promise<Record<string, unknown>> {
  if (process.env.OPENAPI_PATH) return JSON.parse(readFileSync(process.env.OPENAPI_PATH, 'utf8'));
  const url = API.replace(/\/$/, '') + '/docs-json';
  // A API pode estar acordando (hospedagem gratuita): tenta por cerca de um minuto.
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as Record<string, unknown>;
    } catch (e) {
      if (attempt >= 12) throw new Error(`Não consegui ler o contrato em ${url}: ${e instanceof Error ? e.message : e}`);
      await new Promise((done) => setTimeout(done, 5_000));
    }
  }
}

interface Session {
  conversation: Conversation;
  lastUsed: number;
  userId: string;
  accessToken: string;
}
const sessions = new Map<string, Session>();

/** Troca o token da conversa pelo atual do app, só se for da mesma pessoa. */
async function useToken(s: Session, accessToken: unknown): Promise<boolean> {
  if (typeof accessToken !== 'string' || !accessToken || accessToken === s.accessToken) return true;
  if ((await identify(API, accessToken)).userId !== s.userId) return false;
  s.accessToken = accessToken;
  s.conversation.agent.setAccessToken(accessToken);
  return true;
}

setInterval(() => {
  for (const [id, s] of sessions) if (Date.now() - s.lastUsed > TTL_MS) sessions.delete(id);
}, 60_000).unref();

/** Chave da família (salva pela tela do agente); sem ela, a do ambiente. */
async function modelCredentials(accessToken: string): Promise<{ apiKey: string; model?: string } | null> {
  const res = await fetch(API.replace(/\/$/, '') + '/agent/credentials', { headers: { Authorization: `Bearer ${accessToken}` } });
  if (res.ok) return (await res.json()) as { apiKey: string; model: string };
  if (res.status !== 404) throw new Error(`Não consegui buscar a chave do agente (API ${res.status}).`);
  return process.env.ANTHROPIC_API_KEY ? { apiKey: process.env.ANTHROPIC_API_KEY } : null;
}

async function readJson(req: IncomingMessage): Promise<any> {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 64_000) throw new Error('payload grande demais');
  }
  return raw ? JSON.parse(raw) : {};
}

function send(res: ServerResponse, status: number, body: unknown, origin?: string) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    ...(origin && ORIGINS.includes(origin)
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS' }
      : {}),
  });
  res.end(JSON.stringify(body));
}

createServer(async (req, res) => {
  const origin = req.headers.origin;
  try {
    if (req.method === 'OPTIONS') return send(res, 204, {}, origin);
    const url = new URL(req.url ?? '/', 'http://x');
    const parts = url.pathname.split('/').filter(Boolean);

    if (req.method === 'GET' && parts[0] === 'health') return send(res, 200, { status: 'ok' }, origin);

    if (req.method === 'POST' && parts.length === 1 && parts[0] === 'sessions') {
      const { accessToken, refreshToken } = await readJson(req);
      if (!accessToken) return send(res, 400, { code: 'VALIDATION', message: 'Falta o token de acesso.' }, origin);
      const auth = await sessionFromTokens(API, { accessToken, refreshToken });
      const creds = await modelCredentials(auth.accessToken);
      if (!creds) {
        return send(res, 409, { code: 'NO_API_KEY', message: 'Falta a chave da IA. Salve a chave da Anthropic em Configurações.' }, origin);
      }
      const anthropic = new Anthropic({ apiKey: creds.apiKey });
      const conversation = new Conversation(
        (io) =>
          new VoiceAgent({
            catalog,
            anthropic,
            model: creds.model,
            apiBaseUrl: API,
            accessToken: auth.accessToken,
            refreshAccessToken: auth.refresh,
            role: auth.role,
            userName: auth.userName,
            io,
            onApiCall: (l) => console.log(`[api] ${l}`),
          }),
      );
      const sessionId = randomUUID();
      sessions.set(sessionId, { conversation, lastUsed: Date.now(), userId: auth.userId, accessToken: auth.accessToken });
      return send(res, 201, { sessionId, userName: auth.userName, role: auth.role }, origin);
    }

    if (parts[0] === 'sessions' && parts[1]) {
      const s = sessions.get(parts[1]);
      if (!s) return send(res, 404, { code: 'NOT_FOUND', message: 'Sessão não encontrada ou expirada.' }, origin);
      s.lastUsed = Date.now();
      if (req.method === 'DELETE' && parts.length === 2) {
        sessions.delete(parts[1]);
        return send(res, 200, { ok: true }, origin);
      }
      if (req.method === 'POST' && parts[2] === 'say') {
        const { text, accessToken } = await readJson(req);
        if (typeof text !== 'string' || !text.trim()) return send(res, 400, { code: 'VALIDATION', message: 'Falta a fala.' }, origin);
        if (!(await useToken(s, accessToken))) return send(res, 403, { code: 'FORBIDDEN', message: 'Esta conversa é de outra pessoa.' }, origin);
        return send(res, 200, await s.conversation.say(text.slice(0, 1000)), origin);
      }
      if (req.method === 'POST' && parts[2] === 'answer') {
        const { confirm, accessToken } = await readJson(req);
        if (!(await useToken(s, accessToken))) return send(res, 403, { code: 'FORBIDDEN', message: 'Esta conversa é de outra pessoa.' }, origin);
        return send(res, 200, await s.conversation.answer(confirm === true), origin);
      }
    }
    send(res, 404, { code: 'NOT_FOUND', message: 'Rota não existe.' }, origin);
  } catch (e) {
    console.error(e);
    send(res, 500, { code: 'INTERNAL', message: e instanceof Error ? e.message : 'erro' }, origin);
  }
}).listen(PORT, () => console.log(`Agente de voz em http://localhost:${PORT} (API ${API})`));
