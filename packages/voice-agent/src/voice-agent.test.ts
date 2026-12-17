import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { VoiceAgent } from './agent';
import { buildCatalog, operationName, searchCatalog } from './catalog';
import { isAllowedForRole, needsConfirmation } from './policy';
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
  it('pergunta com a frase em português do modelo, ou uma genérica, nunca o resumo em inglês', async () => {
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
    await run('await api.tasks.archive({ path: { id: "a" }, confirm: "Vou apagar a tarefa Arrumar a cama" })');
    await run('await api.tasks.archive({ path: { id: "a" } })');
    expect(asked[0]).toBe('Vou apagar a tarefa Arrumar a cama. Posso continuar?');
    expect(asked[1]).toBe('Vou apagar um registro. Posso continuar?');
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
