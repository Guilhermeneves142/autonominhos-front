// Protótipo em texto: simula a conversa por voz no terminal (stdin = fala do usuário, stdout = fala do agente).
// Uso: ANTHROPIC_API_KEY=... pnpm --filter @app/voice-agent chat
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { VoiceAgent, type VoiceIO } from './agent';
import { signIn } from './auth';
import { buildCatalog } from './catalog';

const API = process.env.API_URL ?? 'http://localhost:3333';
const SPEC = process.env.OPENAPI_PATH ?? '../../../autonominhos-back/openapi.json';
const EMAIL = process.env.AGENT_EMAIL ?? 'marina@exemplo.com';
const PASSWORD = process.env.AGENT_PASSWORD ?? 'autonominhos123';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const io: VoiceIO = {
  async say(t) {
    console.log(`\n🔊 ${t}\n`);
  },
  async confirm(q) {
    const a = await rl.question(`\n🔊 ${q} (sim/não) `);
    return /^\s*(s|sim|pode|claro|confirmo)/i.test(a);
  },
};

const auth = await signIn(API, EMAIL, PASSWORD);

const agent = new VoiceAgent({
  catalog: buildCatalog(JSON.parse(readFileSync(new URL(SPEC, import.meta.url), 'utf8'))),
  apiBaseUrl: API,
  accessToken: auth.accessToken,
  refreshAccessToken: auth.refresh,
  role: auth.role,
  userName: auth.userName,
  io,
  onApiCall: (l) => console.log(`   [api] ${l}`),
});

await io.say('Olá! Sou o assistente do Autonominhos. Como posso ajudar?');
for (;;) {
  const said = (await rl.question('🎤 ')).trim();
  if (!said || /^(sair|tchau)$/i.test(said)) break;
  const { reply, metrics: m } = await agent.turnDetailed(said);
  await io.say(reply);
  console.log(`   [métricas] ${m.latencyMs}ms · ${m.modelCalls} chamadas ao modelo · ${m.apiCalls} à API · ${m.inputTokens} tokens entrada (${m.cacheReadTokens} em cache) · ${m.outputTokens} saída`);
}
rl.close();
