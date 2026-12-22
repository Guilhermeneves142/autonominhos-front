// Roda o roteiro com o modelo real contra a API local. Custa tokens: precisa de ANTHROPIC_API_KEY.
//   ANTHROPIC_API_KEY=... pnpm --filter @app/voice-agent eval            (todos)
//   ANTHROPIC_API_KEY=... pnpm --filter @app/voice-agent eval criar-tarefa (um)
import { readFileSync } from 'node:fs';
import { VoiceAgent } from './agent';
import { signIn } from './auth';
import { buildCatalog } from './catalog';
import { checkSpeech, scenarios } from './scenarios';

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('Defina ANTHROPIC_API_KEY para rodar os evals (eles chamam o modelo de verdade).');
  process.exit(2);
}
const API = process.env.API_URL ?? 'http://localhost:3333';
const catalog = buildCatalog(JSON.parse(readFileSync(new URL('../../../../autonominhos-back/openapi.json', import.meta.url), 'utf8')));
const only = process.argv[2];

let failed = 0;
const totals = { latencyMs: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, turns: 0 };
for (const sc of scenarios.filter((s) => !only || s.id === only)) {
  const auth = await signIn(API, 'marina@exemplo.com', 'autonominhos123');
  const calls: string[] = [];
  const agent = new VoiceAgent({
    catalog, apiBaseUrl: API, accessToken: auth.accessToken, refreshAccessToken: auth.refresh,
    role: auth.role, userName: auth.userName,
    io: { say: async () => {}, confirm: async () => sc.confirm },
    onApiCall: (l) => calls.push(l),
  });
  let reply = '';
  const problems: string[] = [];
  for (const said of sc.says) {
    const r = await agent.turnDetailed(said);
    reply = r.reply;
    const speech = checkSpeech(reply);
    if (speech) problems.push(speech);
    totals.latencyMs += r.metrics.latencyMs; totals.inputTokens += r.metrics.inputTokens;
    totals.outputTokens += r.metrics.outputTokens; totals.cacheReadTokens += r.metrics.cacheReadTokens; totals.turns++;
  }
  const why = sc.check(calls, reply);
  if (why) problems.push(why);
  if (problems.length) failed++;
  console.log(`${problems.length ? '✗' : '✓'} ${sc.id}${problems.length ? ' — ' + problems.join('; ') : ''}\n    "${reply.slice(0, 160)}"`);
}
console.log(`\n${failed ? failed + ' falharam' : 'todos passaram'} · ${totals.turns} turnos · média ${Math.round(totals.latencyMs / Math.max(1, totals.turns))}ms/turno · ${totals.inputTokens} tokens de entrada (${totals.cacheReadTokens} em cache) · ${totals.outputTokens} de saída`);
process.exit(failed ? 1 : 0);
