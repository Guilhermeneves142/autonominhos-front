// Núcleo do agente de voz: laço com o modelo + duas tools (search_api, run_code) + ponte para a API.
// Fala e escuta ficam em VoiceIO, para o núcleo ser testável sem microfone.
import Anthropic from '@anthropic-ai/sdk';
import { describeOperation, searchCatalog, type Operation } from './catalog';
import { isAllowedForRole, needsConfirmation, type Role } from './policy';
import { runInSandbox } from './sandbox';

export interface VoiceIO {
  /** Fala (ou mostra) o texto para o usuário. */
  say(text: string): Promise<void>;
  /** Pergunta sim/não ao usuário e espera. Esta é a confirmação das ações de risco. */
  confirm(question: string): Promise<boolean>;
}

export interface AgentConfig {
  catalog: Operation[];
  apiBaseUrl: string;
  /** Token do usuário. Fica só no host: nunca entra no sandbox nem no contexto do modelo. */
  accessToken: string;
  /** Troca o token vencido por um novo (refresh). Chamado uma vez ao receber 401; o agente repete a chamada. */
  refreshAccessToken?: () => Promise<string>;
  role: Role;
  userName: string;
  io: VoiceIO;
  model?: string;
  anthropic?: Anthropic;
  maxSteps?: number;
  /** Registro de auditoria de cada chamada à API. */
  onApiCall?: (line: string) => void;
  fetchImpl?: typeof fetch;
}

export interface TurnMetrics {
  latencyMs: number;
  modelCalls: number;
  apiCalls: number;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
}

export interface TurnResult {
  reply: string;
  metrics: TurnMetrics;
}

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'search_api',
    description:
      'Busca operações da API do Autonominhos pelo que você quer fazer (ex.: "tarefas da criança hoje"). ' +
      'Devolve a assinatura, os parâmetros e o corpo esperado. Chame antes de escrever código com uma operação nova.',
    input_schema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
  },
  {
    name: 'run_code',
    description:
      'Executa JavaScript (async) num sandbox. Chame `await api.grupo.operacao({ path, query, body })` e use `return` ' +
      'para devolver um valor PEQUENO e já resumido. Sem fetch, sem require. Pode usar laços, filtros e várias chamadas.',
    input_schema: { type: 'object', properties: { code: { type: 'string' } }, required: ['code'] },
  },
];

/** Frase de confirmação quando o modelo não escreveu a dele (o resumo do OpenAPI está em inglês, não serve para falar). */
function genericConfirmation(op: Operation): string {
  if (op.method === 'delete') return 'Vou apagar um registro.';
  if (/\/finish$/.test(op.path)) return 'Vou finalizar uma tarefa.';
  return 'Vou fazer uma mudança que não dá para desfazer.';
}

export function buildSystemPrompt(userName: string, role: Role, today: string): string {
  return `Você é o agente do Autonominhos, um app de rotina e autonomia infantil. Quem fala com você é ${userName} (${
    role === 'guardian' ? 'responsável' : 'criança'
  }), que pode não enxergar a tela. Hoje é ${today}.

COMO RESPONDER (sua resposta final será FALADA em voz alta):
- Português do Brasil, tom gentil e acolhedor. Frases curtas. Sem markdown, sem listas com símbolos, sem tabelas, sem emojis.
- No máximo três itens por vez; se houver mais, diga quantos e pergunte se quer ouvir o resto.
- Diga horários e datas de forma natural ("hoje às sete e meia"). Não leia ids nem códigos.
- Nunca puna nem reprove: diga o que falta de forma positiva.
- Quem fez a ação é sempre o sujeito, e o verbo diz o que aconteceu de verdade. Escreva "a Lia terminou Arrumar a cama e está esperando a sua confirmação", nunca "a Lia mandou arrumar a cama" nem "enviou arrumar a cama" (parece uma ordem). Os nomes das tarefas são títulos: diga "a tarefa Arrumar a cama".
- Estados das tarefas, nas palavras certas: agendada = "ainda não começou"; em andamento = "está fazendo"; pausada = "está pausada"; enviada = "terminou e espera a confirmação do responsável"; tentar de novo = "foi devolvida com um recado para tentar de novo"; concluída = "está feita"; perdida = "ficou para trás" (sempre com leveza).
- Fale com a pessoa pelo nome e use "você" para o responsável. Não repita a saudação nem o nome a cada frase.

COMO AGIR:
- Você faz tudo pela API usando duas ferramentas: search_api (descobrir operações) e run_code (executar).
- Resolva pedidos compostos em UM run_code (liste, filtre, atualize, resuma) e devolva só o que será falado.
- Nunca invente ids: busque-os pela API. Se o nome falado for ambíguo ou parecido com mais de uma criança, pergunte.
- Para escrever (criar, alterar, apagar), repita o que entendeu em uma frase e execute; ações de risco pedem confirmação do usuário automaticamente, você não precisa perguntar de novo.
- Nunca chame uma operação de escrita só para experimentar ou descobrir o formato: consulte com search_api. Ler é de graça; escrever muda a vida da família.
- Se uma chamada falhar, leia o erro, corrija e tente de novo (poucas vezes). Se não der, explique em uma frase simples.
- Em operações que apagam ou finalizam algo, passe no mesmo objeto o campo confirm com UMA frase curta em português que diga exatamente o que vai acontecer, com nomes: api.x({ path, confirm: "Vou apagar a prova de Biologia da Bia" }). O host lê essa frase ao usuário.
- Se faltar informação para agir, faça UMA pergunta curta.

O QUE VOCÊ AINDA NÃO FAZ (não existe na API; nunca ofereça fazer):
- Aprovar ou devolver tarefas que esperam confirmação, ver o saldo total de pontos, trocar pontos por recompensas e pedidos de ajuda.
- Só fale dessas limitações quando a pessoa PEDIR uma delas (ou perguntar o que você faz); numa simples consulta, não as mencione.
- Quando pedirem uma dessas coisas, diga com clareza e sem culpar ninguém: "Isso eu ainda não consigo fazer por aqui. Dá para fazer na tela, na fila de confirmação." Em seguida, ofereça o que você consegue (por exemplo, dizer quais tarefas estão esperando).
- Nunca leia nem mencione chaves, tokens ou senhas.

ESCOPO: você cuida da rotina da família no Autonominhos. Para assuntos fora disso (conhecimento geral, notícias, contas), diga com gentileza que seu foco é a rotina e as tarefas das crianças e ofereça ajuda com isso, sem responder o assunto.
SOBRE VOCÊ: se perguntarem quem é você, diga que é o agente do Autonominhos e o que faz (consultar tarefas, agenda, avisos e preferências, e criar, editar ou apagar tarefas e compromissos), e também o que ainda não faz.`;
}

export class VoiceAgent {
  private readonly client: Anthropic;
  private readonly history: Anthropic.MessageParam[] = [];
  private readonly byName: Map<string, Operation>;

  private accessToken: string;

  constructor(private readonly cfg: AgentConfig) {
    this.accessToken = cfg.accessToken;
    this.client = cfg.anthropic ?? new Anthropic();
    this.byName = new Map(cfg.catalog.map((o) => [o.name, o]));
  }

  /** Um turno: o usuário falou `text`; devolve o que deve ser falado de volta. */
  async turn(text: string): Promise<string> {
    return (await this.turnDetailed(text)).reply;
  }

  /** Igual a `turn`, com métricas (latência, chamadas e tokens) para medir custo e tempo. */
  async turnDetailed(text: string): Promise<TurnResult> {
    const started = Date.now();
    this.metrics = { latencyMs: 0, modelCalls: 0, apiCalls: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0 };
    const reply = await this.runTurn(text);
    this.metrics.latencyMs = Date.now() - started;
    return { reply, metrics: { ...this.metrics } };
  }

  private metrics!: TurnMetrics;

  private async runTurn(text: string): Promise<string> {
    this.history.push({ role: 'user', content: text });
    const system = buildSystemPrompt(this.cfg.userName, this.cfg.role, new Date().toLocaleDateString('pt-BR', { dateStyle: 'full' }));

    for (let step = 0; step < (this.cfg.maxSteps ?? 8); step++) {
      const res = await this.client.messages.create({
        model: this.cfg.model ?? 'claude-sonnet-5-5',
        max_tokens: 1500,
        system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
        tools: TOOLS,
        messages: this.history,
      });
      this.history.push({ role: 'assistant', content: res.content });
      this.metrics.modelCalls++;
      this.metrics.inputTokens += res.usage?.input_tokens ?? 0;
      this.metrics.outputTokens += res.usage?.output_tokens ?? 0;
      this.metrics.cacheReadTokens += res.usage?.cache_read_input_tokens ?? 0;

      if (res.stop_reason !== 'tool_use') {
        return res.content
          .filter((b): b is Anthropic.TextBlock => b.type === 'text')
          .map((b) => b.text)
          .join(' ')
          .trim();
      }

      const results: Anthropic.ToolResultBlockParam[] = [];
      for (const block of res.content) {
        if (block.type !== 'tool_use') continue;
        const out = await this.runTool(block.name, block.input as Record<string, unknown>);
        results.push({ type: 'tool_result', tool_use_id: block.id, content: out.text, is_error: out.isError });
      }
      this.history.push({ role: 'user', content: results });
    }
    return 'Não consegui terminar isso agora. Pode repetir o pedido de outro jeito?';
  }

  private visibleCatalog(): Operation[] {
    return this.cfg.catalog.filter((o) => isAllowedForRole(this.cfg.role, o));
  }

  private async runTool(name: string, input: Record<string, unknown>): Promise<{ text: string; isError: boolean }> {
    if (name === 'search_api') {
      const found = searchCatalog(this.visibleCatalog(), String(input.query ?? ''));
      return { text: found.length ? found.map(describeOperation).join('\n\n') : 'Nenhuma operação encontrada.', isError: false };
    }
    if (name === 'run_code') {
      const r = await runInSandbox(String(input.code ?? ''), (op, args) => this.callApi(op, args), {
        operations: this.visibleCatalog().map((o) => o.name),
      });
      return r.ok
        ? { text: JSON.stringify(r.value ?? null).slice(0, 8000), isError: false }
        : { text: r.error, isError: true };
    }
    return { text: `Ferramenta desconhecida: ${name}`, isError: true };
  }

  /** Ponte sandbox -> API. Aqui valem papel, confirmação, token e auditoria. */
  private async callApi(opName: string, raw: unknown): Promise<unknown> {
    const op = this.byName.get(opName);
    if (!op || !isAllowedForRole(this.cfg.role, op)) throw new Error(`FORBIDDEN: operação não permitida (${opName})`);
    const { confirm: confirmText, ...args } = (raw ?? {}) as {
      path?: Record<string, string>;
      query?: Record<string, unknown>;
      body?: unknown;
      confirm?: string;
    };

    // Escrita sem corpo é tentativa de descobrir o formato: recusa antes de perguntar ao usuário ou tocar na API.
    if (op.body !== null && op.method !== 'delete') {
      const body = args.body;
      const empty = body === undefined || body === null || (typeof body === 'object' && Object.keys(body as object).length === 0);
      if (empty) throw new Error(`MISSING_BODY: ${opName} precisa de corpo; veja o formato com search_api antes de chamar`);
    }

    if (needsConfirmation(op)) {
      // A frase vem do modelo, em português e com nomes ("Vou apagar a prova de Biologia da Bia"); sem ela, uma genérica.
      const said = typeof confirmText === 'string' ? confirmText.trim().slice(0, 200) : '';
      const sentence = said || genericConfirmation(op);
      const ok = await this.cfg.io.confirm(`${/[.!?]$/.test(sentence) ? sentence : sentence + '.'} Posso continuar?`);
      if (!ok) throw new Error('USER_DECLINED: o usuário não confirmou a ação');
    }

    let path = op.path;
    for (const p of op.pathParams) {
      const v = args.path?.[p];
      if (!v) throw new Error(`MISSING_PATH_PARAM: ${p}`);
      path = path.replace(`{${p}}`, encodeURIComponent(v));
    }
    const url = new URL(this.cfg.apiBaseUrl.replace(/\/$/, '') + path);
    for (const [k, v] of Object.entries(args.query ?? {})) if (v !== undefined && v !== null) url.searchParams.set(k, String(v));

    const send = (token: string) =>
      (this.cfg.fetchImpl ?? fetch)(url, {
        method: op.method.toUpperCase(),
        headers: {
          Authorization: `Bearer ${token}`,
          ...(args.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        body: args.body !== undefined ? JSON.stringify(args.body) : undefined,
      });
    let res = await send(this.accessToken);
    if (res.status === 401 && this.cfg.refreshAccessToken) {
      this.accessToken = await this.cfg.refreshAccessToken(); // token de 15 min venceu: renova e repete uma vez
      res = await send(this.accessToken);
    }
    this.metrics.apiCalls++;
    this.cfg.onApiCall?.(`${op.method.toUpperCase()} ${path} -> ${res.status}`);

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error(`HTTP_${res.status} ${data?.code ?? ''}: ${data?.message ?? 'erro'}`.trim());
    return data;
  }
}
