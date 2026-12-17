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
  { method: 'post', test: /^\/occurrences\/[^/]+\/(start|pause|resume|finish|try-again)$/ },
];

export function isAllowedForRole(role: Role, op: Operation): boolean {
  // /agent/* guarda a chave da IA (e /agent/credentials a devolve decifrada): o modelo nunca chega nela.
  if (op.path.startsWith('/agent/')) return false;
  if (role === 'guardian') return !op.path.startsWith('/auth/') || op.path === '/auth/me';
  return CHILD_ALLOWED.some((r) => r.method === op.method && r.test.test(op.path));
}

/** Operações que mudam algo difícil de desfazer: pedem "sim" do usuário, por voz, antes de executar. */
export function needsConfirmation(op: Operation): boolean {
  if (op.method === 'delete') return true;
  if (op.path === '/family' && op.method === 'patch') return true;
  if (/^\/occurrences\/\{[^}]+\}\/finish$/.test(op.path)) return true;
  return false;
}
