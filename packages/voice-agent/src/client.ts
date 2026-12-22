// Parte do pacote que roda no NAVEGADOR: sem Node, sem QuickJS, sem SDK do modelo.
// Fala com o servidor do agente (server.ts) e interpreta respostas de sim/não faladas.

export type ClientOutcome =
  | { type: 'reply'; reply: string; metrics?: Record<string, number> }
  | { type: 'confirm'; question: string }
  | { type: 'error'; message: string };

export interface AgentSessionInfo {
  sessionId: string;
  userName: string;
  role: 'guardian' | 'child';
}

export class AgentClient {
  constructor(
    private readonly baseUrl: string,
    private readonly fetchImpl: typeof fetch = (...a) => fetch(...a),
  ) {}

  private async post<T>(path: string, body: unknown): Promise<T> {
    const res = await this.fetchImpl(this.baseUrl.replace(/\/$/, '') + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string };
    if (!res.ok) throw new Error(data.message ?? `O assistente respondeu ${res.status}.`);
    return data;
  }

  start(tokens: { accessToken: string; refreshToken?: string }) {
    return this.post<AgentSessionInfo>('/sessions', tokens);
  }
  say(sessionId: string, text: string) {
    return this.post<ClientOutcome>(`/sessions/${sessionId}/say`, { text });
  }
  answer(sessionId: string, confirm: boolean) {
    return this.post<ClientOutcome>(`/sessions/${sessionId}/answer`, { confirm });
  }
}

/** Lê um "sim" ou "não" falado em pt-BR. `null` = não deu para entender (o app pergunta de novo). */
export function parseYesNo(spoken: string): boolean | null {
  const t = spoken
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .trim();
  if (!t) return null;
  const no = /\b(nao|negativo|cancela|cancelar|pare|deixa pra la|esquece|nunca)\b/.test(t);
  const yes = /\b(sim|pode|claro|confirmo|confirmar|confirma|isso mesmo|ok|okay|beleza|vai|faz|faca|positivo|com certeza)\b/.test(t);
  if (yes && no) return null; // "sim, não..." é ambíguo: melhor perguntar de novo do que agir errado
  if (no) return false;
  if (yes) return true;
  return null;
}
