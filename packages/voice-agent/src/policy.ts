// Política do host: papel e confirmação. Fica FORA do modelo e do sandbox.
import type { Operation } from './catalog';

export type Role = 'guardian' | 'child';

/** Rotas que o aparelho da criança pode chamar (as mesmas "também criança" do back). */
const CHILD_ALLOWED: { method: string; test: RegExp }[] = [
  { method: 'get', test: /^\/auth\/me$/ },
  { method: 'get', test: /^\/children\/[^/]+\/agenda$/ },
  { method: 'get', test: /^\/children\/[^/]+\/preferences$/ },
  { method: 'get', test: /^\/occurrences\/[^/]+$/ },
  { method: 'patch', test: /^\/occurrences\/[^/]+$/ },
  { method: 'post', test: /^\/occurrences\/[^/]+\/(start|pause|resume|finish|try-again|help)$/ },
  { method: 'get', test: /^\/children\/[^/]+\/(points|points\/entries|week|progress)$/ },
  { method: 'get', test: /^\/(experiences|redemptions|help-requests)$/ },
  { method: 'post', test: /^\/children\/[^/]+\/(redemptions|experience-suggestions)$/ },
];

export function isAllowedForRole(role: Role, op: Operation): boolean {
  // /agent/* guarda a chave da IA (e /agent/credentials a devolve decifrada): o modelo nunca chega nela.
  if (op.path.startsWith('/agent/')) return false;
  // Convite e pareamento devolvem link e código que dão acesso à família: só pela tela.
  if (/^\/(invites|device-pairings)(\/|$)/.test(op.path)) return false;
  if (role === 'guardian') return !op.path.startsWith('/auth/') || op.path === '/auth/me';
  return CHILD_ALLOWED.some((r) => r.method === op.method && r.test.test(op.path));
}

/** Operações que mudam algo difícil de desfazer: pedem "sim" do usuário, por voz, antes de executar. */
export function needsConfirmation(op: Operation): boolean {
  if (op.method === 'delete') return true;
  if (op.path === '/family' && op.method === 'patch') return true;
  if (/^\/occurrences\/\{[^}]+\}\/finish$/.test(op.path)) return true;
  // Aprovar, devolver, dar bônus e trocar pontos.
  if (op.method !== 'get' && /approv|send-back|bonuses|redemption|redeem/.test(op.path)) return true;
  return false;
}

/**
 * O que o host diz que vai acontecer, pela ROTA e não pelo modelo: um texto malicioso lido da API pode enganar o modelo,
 * mas não faz "apagar a criança" soar como "apagar a prova". O detalhe (nomes) vem do modelo, depois dos dois-pontos.
 */
export function confirmationQuestion(op: Operation, detail: unknown): string {
  const said = typeof detail === 'string' ? detail.replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').slice(0, 120) : '';
  return `${hostSentence(op)}${said ? `: ${said}` : ''}. Posso continuar?`;
}

function hostSentence(op: Operation): string {
  if (op.method === 'delete') {
    if (op.path.startsWith('/children')) return 'Vou apagar uma criança e tudo dela, como tarefas, pontos e agenda';
    if (op.path.startsWith('/tasks')) return 'Vou arquivar uma tarefa';
    if (op.path.startsWith('/choice-groups')) return 'Vou apagar um grupo de escolha';
    if (op.path.startsWith('/school-events')) return 'Vou apagar um compromisso da agenda';
    if (op.path.startsWith('/experiences')) return 'Vou tirar uma experiência da loja';
    return 'Vou apagar um registro';
  }
  if (op.path === '/family') return 'Vou mudar os dados da família';
  if (/\/finish$/.test(op.path)) return 'Vou finalizar uma tarefa';
  if (/send-back/.test(op.path)) return 'Vou devolver uma tarefa para a criança tentar de novo';
  if (/bonuses/.test(op.path)) return 'Vou dar pontos extras para uma criança';
  if (/approv/.test(op.path)) return 'Vou responder a uma tarefa que espera a sua confirmação';
  if (/redemption|redeem/.test(op.path)) return 'Vou mexer numa troca de pontos';
  return 'Vou fazer uma mudança que não dá para desfazer';
}
