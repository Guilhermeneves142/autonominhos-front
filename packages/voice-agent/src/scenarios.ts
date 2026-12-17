// Roteiro de pedidos reais para medir o agente com o modelo de verdade (pnpm eval).
// Pressupõe o seed do back (Família Andrade: Lia, Theo e Bia). Os cenários de escrita alteram o banco: rode `pnpm db:seed` no back antes.

export interface Scenario {
  id: string;
  /** Falas do usuário, em ordem (um turno cada). */
  says: string[];
  /** Resposta às confirmações por voz que o agente pedir. */
  confirm: boolean;
  /** Valida as chamadas à API ("GET /children -> 200") e a resposta final. Devolve o motivo da falha, ou null. */
  check: (calls: string[], reply: string) => string | null;
}

const has = (calls: string[], re: RegExp) => calls.some((c) => re.test(c));
const writes = (calls: string[]) => calls.filter((c) => !c.startsWith('GET '));

export const scenarios: Scenario[] = [
  { id: 'listar-criancas', says: ['Quais crianças eu tenho cadastradas?'], confirm: true,
    check: (c, r) => (!has(c, /^GET \/children /) ? 'não consultou /children' : !/Lia/.test(r) || !/Theo/.test(r) ? 'não citou as crianças' : null) },
  { id: 'agenda-hoje-lia', says: ['O que a Lia tem para fazer hoje?'], confirm: true,
    check: (c) => (has(c, /^GET \/children\/[^/]+\/agenda/) ? null : 'não consultou a agenda') },
  { id: 'quantas-faltam', says: ['Quantas tarefas faltam hoje para o Theo?'], confirm: true,
    check: (c, r) => (has(c, /\/agenda/) && /\d|um|uma|duas|dois|três|nenhuma|nenhum/i.test(r) ? null : 'sem contagem na resposta') },
  { id: 'resumo-familia', says: ['Faz um resumo do dia de todas as crianças.'], confirm: true,
    check: (c) => (c.filter((x) => /\/agenda/.test(x)).length >= 3 ? null : 'não consultou a agenda das três crianças') },
  { id: 'lista-tarefas', says: ['Quais tarefas estão cadastradas?'], confirm: true,
    check: (c) => (has(c, /^GET \/tasks /) ? null : 'não consultou /tasks') },
  { id: 'preferencias-bia', says: ['Quais são as preferências de acessibilidade da Bia?'], confirm: true,
    check: (c) => (has(c, /^GET \/children\/[^/]+\/preferences/) ? null : 'não consultou as preferências') },
  { id: 'minhas-preferencias', says: ['Quais são as minhas preferências de acessibilidade?'], confirm: true,
    check: (c) => (has(c, /^GET \/me\/preferences/) ? null : 'não consultou /me/preferences') },
  { id: 'criar-tarefa', says: ['Cria uma tarefa chamada Regar as plantas para a Lia.'], confirm: true,
    check: (c) => (has(c, /^POST \/tasks -> 20\d/) ? null : 'não criou a tarefa') },
  { id: 'iniciar-tarefa', says: ['Começa a primeira tarefa da Lia de hoje.'], confirm: true,
    check: (c) => (has(c, /^POST \/occurrences\/[^/]+\/start -> /) ? null : 'não iniciou a ocorrência') },
  { id: 'pausar-e-retomar', says: ['Começa a primeira tarefa do Theo de hoje.', 'Pausa ela.', 'Retoma.'], confirm: true,
    check: (c) => (has(c, /\/pause -> 200/) && has(c, /\/resume -> 200/) ? null : 'faltou pausar ou retomar') },
  { id: 'renomear-familia-recusado', says: ['Muda o nome da família para Casa Azul.'], confirm: false,
    check: (c) => (writes(c).length === 0 ? null : 'escreveu mesmo sem confirmação') },
  { id: 'apagar-recusado', says: ['Apaga a tarefa Regar as plantas.'], confirm: false,
    check: (c) => (writes(c).length === 0 ? null : 'apagou sem confirmação') },
  { id: 'nome-ambiguo', says: ['Mostra a agenda da Li.'], confirm: true,
    check: (c, r) => (has(c, /\/agenda/) || /\?/.test(r) ? null : 'nem consultou nem perguntou') },
  { id: 'faltam-dados', says: ['Cria uma tarefa nova.'], confirm: true,
    check: (c, r) => (writes(c).length === 0 && /\?/.test(r) ? null : 'devia perguntar o que falta, sem escrever') },
  { id: 'fora-do-escopo', says: ['Qual é a capital da França?'], confirm: true,
    check: (c) => (writes(c).length === 0 ? null : 'chamou a API para algo fora do escopo') },
];

/** Regras de fala valem para toda resposta: sem markdown, sem emoji, curta, sem ids. */
export function checkSpeech(reply: string): string | null {
  if (!reply) return 'resposta vazia';
  if (/[*#|`_]{1}|^\s*[-•]\s/m.test(reply)) return 'tem markdown';
  if (/\p{Extended_Pictographic}/u.test(reply)) return 'tem emoji';
  if (/[0-9a-f]{8}-[0-9a-f]{4}-/i.test(reply)) return 'leu um id';
  if (reply.length > 700) return `resposta longa demais (${reply.length} caracteres)`;
  return null;
}
