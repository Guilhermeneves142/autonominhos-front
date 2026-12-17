// Catálogo de operações derivado do openapi.json do back. É o que o agente "pesquisa" (search_api)
// e o que vira o objeto `api.<grupo>.<operação>` dentro do sandbox.

export type HttpMethod = 'get' | 'post' | 'patch' | 'put' | 'delete';

export interface Operation {
  /** Nome usado no sandbox: `grupo.operacao`, ex.: `occurrences.start`. */
  name: string;
  method: HttpMethod;
  path: string;
  summary: string;
  pathParams: string[];
  queryParams: { name: string; required: boolean; type: string }[];
  /** Schema do corpo, com $ref resolvido (null se a rota não recebe corpo). */
  body: unknown | null;
  /** Schema da resposta 200/201 (null se não há corpo). */
  response: unknown | null;
}

type Json = Record<string, any>;

const METHODS: HttpMethod[] = ['get', 'post', 'patch', 'put', 'delete'];

/** Resolve `$ref` recursivamente (com limite de profundidade, para schemas circulares). */
function resolve(node: any, spec: Json, depth = 0): any {
  if (node === null || typeof node !== 'object') return node;
  if (depth > 6) return { type: 'object' };
  if (Array.isArray(node)) return node.map((n) => resolve(n, spec, depth + 1));
  if (typeof node.$ref === 'string') {
    const target = node.$ref.replace('#/', '').split('/').reduce((acc: any, k: string) => acc?.[k], spec);
    return resolve(target, spec, depth + 1);
  }
  const out: Json = {};
  for (const [k, v] of Object.entries(node)) {
    if (k === 'pattern' || k === 'example') continue; // ruído para o modelo
    out[k] = resolve(v, spec, depth + 1);
  }
  return out;
}

/** `OccurrencesController_start` -> `occurrences.start`. */
export function operationName(operationId: string): string {
  const [controller, method] = operationId.split('_');
  const group = controller.replace(/Controller$/, '');
  return `${group.charAt(0).toLowerCase()}${group.slice(1)}.${method}`;
}

export function buildCatalog(spec: Json): Operation[] {
  const ops: Operation[] = [];
  for (const [path, item] of Object.entries<Json>(spec.paths ?? {})) {
    for (const method of METHODS) {
      const op = item[method];
      if (!op?.operationId) continue;
      const params: Json[] = [...(item.parameters ?? []), ...(op.parameters ?? [])];
      const okResponse = op.responses?.['200'] ?? op.responses?.['201'];
      const okSchema = okResponse?.content?.['application/json']?.schema;
      const bodySchema = op.requestBody?.content?.['application/json']?.schema;
      ops.push({
        name: operationName(op.operationId),
        method,
        path,
        summary: op.summary ?? '',
        pathParams: params.filter((p) => p.in === 'path').map((p) => p.name),
        queryParams: params
          .filter((p) => p.in === 'query')
          .map((p) => ({ name: p.name, required: !!p.required, type: p.schema?.type ?? 'string' })),
        body: bodySchema ? resolve(bodySchema, spec) : null,
        response: okSchema ? resolve(okSchema, spec) : null,
      });
    }
  }
  return ops;
}

/** Busca simples por palavras: nome, rota e resumo. Devolve as melhores `limit` operações. */
export function searchCatalog(catalog: Operation[], query: string, limit = 6): Operation[] {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9áàâãéêíóôõúç]+/i)
    .filter((w) => w.length > 1);
  if (words.length === 0) return catalog.slice(0, limit);
  return catalog
    .map((op) => {
      const hay = `${op.name} ${op.method} ${op.path} ${op.summary}`.toLowerCase();
      return { op, score: words.filter((w) => hay.includes(w)).length };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.op);
}

/** Texto compacto de uma operação, na forma que o modelo lê melhor. */
export function describeOperation(op: Operation): string {
  const lines = [`api.${op.name}(args)  // ${op.method.toUpperCase()} ${op.path} — ${op.summary}`];
  if (op.pathParams.length) lines.push(`  path: { ${op.pathParams.join(', ')} }`);
  if (op.queryParams.length)
    lines.push(`  query: { ${op.queryParams.map((q) => `${q.name}${q.required ? '' : '?'}: ${q.type}`).join(', ')} }`);
  if (op.body) lines.push(`  body: ${JSON.stringify(op.body)}`);
  if (op.response) lines.push(`  returns: ${JSON.stringify(op.response)}`);
  return lines.join('\n');
}
