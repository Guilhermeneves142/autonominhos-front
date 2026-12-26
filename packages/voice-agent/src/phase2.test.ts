import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { VoiceAgent } from './agent';
import { sessionFromTokens } from './auth';
import { buildCatalog } from './catalog';
import { Conversation } from './conversation';
import { checkSpeech, scenarios } from './scenarios';

const catalog = buildCatalog(JSON.parse(readFileSync(new URL('../../../../autonominhos-back/openapi.json', import.meta.url), 'utf8')));

/** Modelo falso: 1º passo chama run_code com `code`, 2º fala. */
const fakeModel = (code: string) => {
  let n = 0;
  return {
    messages: {
      create: async () =>
        ++n === 1
          ? { stop_reason: 'tool_use', content: [{ type: 'tool_use', id: 't', name: 'run_code', input: { code } }], usage: { input_tokens: 100, output_tokens: 20, cache_read_input_tokens: 50 } }
          : { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Pronto.' }], usage: { input_tokens: 30, output_tokens: 5 } },
    },
  } as any;
};

const base = { catalog, apiBaseUrl: 'http://api.test', role: 'guardian' as const, userName: 'Marina' };

describe('refresh de token', () => {
  it('renova uma vez no 401 e repete a chamada', async () => {
    const used: string[] = [];
    const agent = new VoiceAgent({
      ...base, accessToken: 'velho', refreshAccessToken: async () => 'novo',
      io: { say: async () => {}, confirm: async () => true },
      anthropic: fakeModel('return (await api.tasks.list({})).items.length'),
      fetchImpl: (async (_u: URL, init: RequestInit) => {
        const t = (init.headers as Record<string, string>).Authorization;
        used.push(t);
        return t === 'Bearer velho' ? new Response('{"code":"UNAUTHORIZED","message":"x"}', { status: 401 }) : new Response('{"items":[1,2]}', { status: 200 });
      }) as any,
    });
    await agent.turn('lista');
    expect(used).toEqual(['Bearer velho', 'Bearer novo']);
  });

  it('sessionFromTokens renova com o refresh token e guarda o par novo', async () => {
    const bodies: string[] = [];
    const f = (async (url: string, init?: RequestInit) => {
      if (url.endsWith('/auth/me')) return new Response('{"role":"guardian","displayName":"Marina"}');
      bodies.push(String(init?.body));
      return new Response(JSON.stringify({ accessToken: `a${bodies.length}`, refreshToken: `r${bodies.length}` }));
    }) as any;
    const s = await sessionFromTokens('http://api.test', { accessToken: 'a0', refreshToken: 'r0' }, f);
    expect(s.userName).toBe('Marina');
    expect(await s.refresh()).toBe('a1');
    expect(await s.refresh()).toBe('a2');
    expect(bodies).toEqual(['{"refreshToken":"r0"}', '{"refreshToken":"r1"}']); // uso único: usa o par mais novo
  });
});

describe('métricas', () => {
  it('soma tokens, chamadas ao modelo e à API', async () => {
    const agent = new VoiceAgent({
      ...base, accessToken: 't', io: { say: async () => {}, confirm: async () => true },
      anthropic: fakeModel('return (await api.tasks.list({})).items.length'),
      fetchImpl: (async () => new Response('{"items":[]}')) as any,
    });
    const { metrics } = await agent.turnDetailed('x');
    expect(metrics).toMatchObject({ modelCalls: 2, apiCalls: 1, inputTokens: 130, outputTokens: 25, cacheReadTokens: 50 });
    expect(metrics.latencyMs).toBeGreaterThanOrEqual(0);
  });
});

describe('Conversation (confirmação por HTTP)', () => {
  const make = () => {
    const calls: string[] = [];
    const conv = new Conversation(
      (io) => new VoiceAgent({
        ...base, accessToken: 't', io, anthropic: fakeModel('await api.tasks.archive({ path: { id: "abc" } }); return 1'),
        onApiCall: (l) => calls.push(l), fetchImpl: (async () => new Response('{}')) as any,
      }),
    );
    return { conv, calls };
  };
  it('pausa pedindo confirmação e executa depois do "sim"', async () => {
    const { conv, calls } = make();
    const first = await conv.say('apague a tarefa');
    expect(first).toMatchObject({ type: 'confirm' });
    expect(calls).toEqual([]); // nada foi chamado ainda
    const second = await conv.answer(true);
    expect(second).toMatchObject({ type: 'reply', reply: 'Pronto.' });
    expect(calls).toEqual(['DELETE /tasks/abc -> 200']);
  });
  it('não executa depois do "não"', async () => {
    const { conv, calls } = make();
    await conv.say('apague a tarefa');
    expect(await conv.answer(false)).toMatchObject({ type: 'reply' });
    expect(calls).toEqual([]);
  });
  it('digitar "sim" confirma; mudar de assunto cancela e segue a conversa', async () => {
    const yes = make();
    await yes.conv.say('apague a tarefa');
    expect(await yes.conv.say('sim, pode')).toMatchObject({ type: 'reply' });
    expect(yes.calls).toEqual(['DELETE /tasks/abc -> 200']);

    const other = make();
    await other.conv.say('apague a tarefa');
    expect(await other.conv.say('o que tem amanhã?')).toMatchObject({ type: 'reply' });
    expect(other.calls).toEqual([]);
  });
  it('recusa answer sem confirmação pendente', async () => {
    expect(await make().conv.answer(true)).toMatchObject({ type: 'error' });
  });
});

describe('roteiro', () => {
  it('tem 15 cenários com ids únicos', () => {
    expect(scenarios).toHaveLength(15);
    expect(new Set(scenarios.map((s) => s.id)).size).toBe(15);
  });
  it('checkSpeech pega markdown, emoji, id e texto longo', () => {
    expect(checkSpeech('A Lia tem duas tarefas hoje.')).toBeNull();
    expect(checkSpeech('**Lia** tem tarefas')).toMatch(/markdown/);
    expect(checkSpeech('Tudo certo 😀')).toMatch(/emoji/);
    expect(checkSpeech('id 01a270eb-1b40-713f')).toMatch(/id/);
    expect(checkSpeech('a'.repeat(701))).toMatch(/longa/);
  });
});

import { AgentClient, parseYesNo } from './client';

describe('cliente do navegador', () => {
  it('parseYesNo entende respostas faladas', () => {
    expect(parseYesNo('Sim, pode')).toBe(true);
    expect(parseYesNo('pode fazer')).toBe(true);
    expect(parseYesNo('Não')).toBe(false);
    expect(parseYesNo('cancela isso')).toBe(false);
    expect(parseYesNo('sim, não, espera')).toBeNull();
    expect(parseYesNo('hmm talvez')).toBeNull();
    expect(parseYesNo('')).toBeNull();
  });
  it('AgentClient posta nas rotas certas e propaga a mensagem de erro', async () => {
    const seen: string[] = [];
    const f = (async (url: string, init: RequestInit) => {
      seen.push(`${url} ${init.body}`);
      return url.endsWith('/say') ? new Response('{"message":"Sessão expirada."}', { status: 404 }) : new Response('{"sessionId":"s1"}', { status: 201 });
    }) as any;
    const c = new AgentClient('http://agent.test/', f);
    expect((await c.start({ accessToken: 'a', refreshToken: 'r' })).sessionId).toBe('s1');
    await expect(c.say('s1', 'oi')).rejects.toThrow('Sessão expirada.');
    expect(seen[1]).toBe('http://agent.test/sessions/s1/say {"text":"oi"}');
  });
});
