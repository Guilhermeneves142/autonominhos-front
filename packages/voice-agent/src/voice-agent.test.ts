import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { missingFeatures, VoiceAgent } from './agent';
import { buildCatalog, operationName, searchCatalog } from './catalog';
import { confirmationQuestion, isAllowedForRole, needsConfirmation } from './policy';
import { runInSandbox } from './sandbox';

const spec = JSON.parse(readFileSync(new URL('../../../../autonominhos-back/openapi.json', import.meta.url), 'utf8'));
const catalog = buildCatalog(spec);

describe('catálogo', () => {
  it('cobre todas as operações do openapi', () => {
    const total = Object.values<any>(spec.paths).reduce((n, p) => n + Object.keys(p).filter((k) => k !== 'parameters').length, 0);
    expect(catalog).toHaveLength(total);
  });
  it('nomeia como grupo.operacao', () => {
    expect(operationName('OccurrencesController_start')).toBe('occurrences.start');
  });
  it('acha a agenda ao buscar por tarefas de hoje', () => {
    expect(searchCatalog(catalog, 'agenda hoje').map((o) => o.name)).toContain('occurrences.agenda');
  });
});

describe('política', () => {
  const find = (n: string) => catalog.find((o) => o.name === n)!;
  it('criança só alcança rotas de criança', () => {
    expect(isAllowedForRole('child', find('occurrences.start'))).toBe(true);
    expect(isAllowedForRole('child', find('tasks.create'))).toBe(false);
    expect(isAllowedForRole('child', find('families.remove'))).toBe(false);
  });
  it('o modelo nunca alcança a chave da IA (/agent/*)', () => {
    const agentOps = catalog.filter((o) => o.path.startsWith('/agent/'));
    expect(agentOps.length).toBeGreaterThan(0);
    for (const op of agentOps) expect(isAllowedForRole('guardian', op)).toBe(false);
  });
  it('o modelo nunca alcança convites nem pareamento, que dão acesso à família', () => {
    const accessOps = catalog.filter((o) => /^\/(invites|device-pairings)/.test(o.path));
    expect(accessOps.length).toBeGreaterThan(0);
    for (const op of accessOps) expect(isAllowedForRole('guardian', op)).toBe(false);
  });
  it('a criança troca pontos e pede ajuda, mas não aprova nem se dá bônus', () => {
    const op = (method: string, path: string) => catalog.find((o) => o.method === method && o.path === path)!;
    expect(isAllowedForRole('child', op('post', '/children/{childId}/redemptions'))).toBe(true);
    expect(isAllowedForRole('child', op('post', '/occurrences/{id}/help'))).toBe(true);
    expect(isAllowedForRole('child', op('get', '/children/{childId}/points'))).toBe(true);
    expect(isAllowedForRole('child', op('post', '/approvals'))).toBe(false);
    expect(isAllowedForRole('child', op('post', '/children/{childId}/points/bonuses'))).toBe(false);
    expect(isAllowedForRole('child', op('post', '/redemptions/{id}/fulfill'))).toBe(false);
  });
  it('exige confirmação para devolver, dar bônus e trocar pontos', () => {
    for (const path of ['/approvals', '/occurrences/{id}/send-back', '/children/{childId}/points/bonuses', '/children/{childId}/redemptions']) {
      expect(needsConfirmation(catalog.find((o) => o.method === 'post' && o.path === path)!)).toBe(true);
    }
  });
  it('exige confirmação em apagar e finalizar', () => {
    expect(needsConfirmation(find('families.remove'))).toBe(true);
    expect(needsConfirmation(find('occurrences.finish'))).toBe(true);
    expect(needsConfirmation(find('tasks.list'))).toBe(false);
  });
});

describe('sandbox', () => {
  const ops = ['tasks.list'];
  it('chama a ponte e devolve o valor', async () => {
    const r = await runInSandbox('const t = await api.tasks.list({}); return t.length;', async () => [1, 2, 3], { operations: ops });
    expect(r).toEqual({ ok: true, value: 3 });
  });
  it('não tem fetch, process nem require', async () => {
    const r = await runInSandbox('return [typeof fetch, typeof process, typeof require];', async () => null, { operations: ops });
    expect(r).toEqual({ ok: true, value: ['undefined', 'undefined', 'undefined'] });
  });
  it('propaga erro da ponte para o código', async () => {
    const r = await runInSandbox(
      'try { await api.tasks.list({}); } catch (e) { return String(e.message); }',
      async () => {
        throw new Error('HTTP_404');
      },
      { operations: ops },
    );
    expect(r).toEqual({ ok: true, value: 'HTTP_404' });
  });
  it('corta laço infinito', async () => {
    const r = await runInSandbox('while (true) {}', async () => null, { operations: ops, timeoutMs: 300 });
    expect(r.ok).toBe(false);
  });
});

describe('agente', () => {
  /** Modelo falso: 1º passo chama run_code, 2º passo fala. */
  const fakeModel = (code: string) => {
    let calls = 0;
    return {
      messages: {
        create: async () =>
          ++calls === 1
            ? { stop_reason: 'tool_use', content: [{ type: 'tool_use', id: 't1', name: 'run_code', input: { code } }] }
            : { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Pronto.' }] },
      },
    } as any;
  };
  const make = (code: string, confirm: boolean, role: 'guardian' | 'child' = 'guardian') => {
    const sent: string[] = [];
    const agent = new VoiceAgent({
      catalog,
      apiBaseUrl: 'http://api.test',
      accessToken: 'segredo',
      role,
      userName: 'Marina',
      io: { say: async () => {}, confirm: async () => confirm },
      anthropic: fakeModel(code),
      onApiCall: (l) => sent.push(l),
      fetchImpl: (async (url: URL, init: RequestInit) => {
        expect((init.headers as Record<string, string>).Authorization).toBe('Bearer segredo');
        return new Response(JSON.stringify([{ id: 'x' }]), { status: 200 });
      }) as any,
    });
    return { agent, sent };
  };

  it('executa o código do modelo contra a API com o token do host', async () => {
    const { agent, sent } = make('return (await api.tasks.list({})).length', true);
    expect(await agent.turn('quais tarefas?')).toBe('Pronto.');
    expect(sent).toEqual(['GET /tasks -> 200']);
  });
  it('não chama a API se o usuário recusar a confirmação', async () => {
    const { agent, sent } = make('await api.tasks.archive({ path: { id: "a" } })', false);
    await agent.turn('apague a tarefa');
    expect(sent).toEqual([]);
  });
  it('pergunta em português: o host diz a ação, o modelo só completa com o nome', async () => {
    const asked: string[] = [];
    const run = async (code: string) => {
      const agent = new VoiceAgent({
        catalog,
        apiBaseUrl: 'http://api.test',
        accessToken: 't',
        role: 'guardian',
        userName: 'Marina',
        io: { say: async () => {}, confirm: async (q: string) => (asked.push(q), false) },
        anthropic: fakeModel(code),
        fetchImpl: (async () => new Response('{}', { status: 200 })) as any,
      });
      await agent.turn('apague');
    };
    await run('await api.tasks.archive({ path: { id: "a" }, confirm: "Arrumar a cama, da Lia." })');
    await run('await api.tasks.archive({ path: { id: "a" } })');
    expect(asked[0]).toBe('Vou arquivar uma tarefa: Arrumar a cama, da Lia. Posso continuar?');
    expect(asked[1]).toBe('Vou arquivar uma tarefa. Posso continuar?');
  });
  it('escrita sem corpo é recusada antes de confirmar ou chamar a API', async () => {
    let asked = 0;
    const sent: string[] = [];
    const agent = new VoiceAgent({
      catalog,
      apiBaseUrl: 'http://api.test',
      accessToken: 't',
      role: 'guardian',
      userName: 'Marina',
      io: { say: async () => {}, confirm: async () => (asked++, true) },
      anthropic: fakeModel('await api.families.updateFamily({})'),
      onApiCall: (l) => sent.push(l),
      fetchImpl: (async () => new Response('{}', { status: 200 })) as any,
    });
    await agent.turn('mude a família');
    expect(asked).toBe(0);
    expect(sent).toEqual([]);
  });
  it('bloqueia rota fora do papel da criança', async () => {
    const { agent, sent } = make('await api.tasks.create({ body: {} })', true, 'child');
    await agent.turn('crie tarefa');
    expect(sent).toEqual([]);
  });
});

describe('limites e contrato', () => {
  const reply = { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Oi.' }] };
  const base = {
    catalog,
    apiBaseUrl: 'http://api.test',
    accessToken: 'velho',
    role: 'guardian' as const,
    userName: 'Marina',
    io: { say: async () => {}, confirm: async () => true },
  };

  it('a limitação some quando a rota aparece no contrato', () => {
    const label = 'aprovar ou devolver tarefas que esperam confirmação';
    const approve = { ...catalog[0], name: 'approvals.create', method: 'post' as const, path: '/approvals' };
    const without = catalog.filter((o) => !/approv/.test(o.path));
    expect(missingFeatures(without)).toContain(label);
    expect(missingFeatures([...without, approve])).not.toContain(label);
    expect(needsConfirmation(approve)).toBe(true);
  });

  it('texto malicioso não disfarça o que será apagado', () => {
    const child = catalog.find((o) => o.method === 'delete' && o.path === '/children/{id}')!;
    expect(confirmationQuestion(child, 'só um aviso\nantigo')).toMatch(/^Vou apagar uma criança e tudo dela.*: só um aviso antigo\. Posso/);
  });

  it('lembra só das últimas falas, sempre inteiras', async () => {
    const sizes: number[] = [];
    const agent = new VoiceAgent({
      ...base,
      maxTurns: 3,
      anthropic: { messages: { create: async (r: any) => (sizes.push(r.messages.length), expect(r.messages[0].role).toBe('user'), reply) } } as any,
    });
    for (let i = 0; i < 6; i++) await agent.turn(`fala ${i}`);
    expect(sizes).toEqual([1, 3, 5, 5, 5, 5]);
  });

  it('fala que falha não estraga as próximas', async () => {
    let n = 0;
    const agent = new VoiceAgent({
      ...base,
      anthropic: { messages: { create: async (r: any) => {
        if (++n === 1) throw new Error('sobrecarregado');
        expect(r.messages).toHaveLength(1);
        return reply;
      } } } as any,
    });
    await expect(agent.turn('primeira')).rejects.toThrow('sobrecarregado');
    expect(await agent.turn('segunda')).toBe('Oi.');
  });

  it('usa o token novo e para no limite de chamadas por fala', async () => {
    const tokens: string[] = [];
    let n = 0;
    const agent = new VoiceAgent({
      ...base,
      maxApiCalls: 3,
      anthropic: { messages: { create: async () =>
        ++n === 1
          ? { stop_reason: 'tool_use', content: [{ type: 'tool_use', id: 't', name: 'run_code', input: { code: 'for (let i = 0; i < 10; i++) await api.tasks.list({})' } }] }
          : reply } } as any,
      fetchImpl: (async (_u: URL, init: RequestInit) => {
        tokens.push((init.headers as Record<string, string>).Authorization);
        return new Response('[]', { status: 200 });
      }) as any,
    });
    agent.setAccessToken('novo');
    await agent.turn('liste');
    expect(tokens).toEqual(['Bearer novo', 'Bearer novo', 'Bearer novo']);
  });
});
