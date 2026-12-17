// Sessão do agente no host: entra na API, guarda o par de tokens e renova quando o de acesso vence.
// O refresh token é de uso único (ADR-0021): cada renovação devolve um par novo, e o antigo morre.

export interface AgentSession {
  accessToken: string;
  role: 'guardian' | 'child';
  userName: string;
  /** Renova o par de tokens. Chamadas simultâneas compartilham a mesma renovação. */
  refresh: () => Promise<string>;
}

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export async function signIn(
  apiBaseUrl: string,
  email: string,
  password: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AgentSession> {
  const res = await fetchImpl(apiBaseUrl.replace(/\/$/, '') + '/auth/sign-in', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`AUTH_FAILED: /auth/sign-in respondeu ${res.status}`);
  return sessionFromTokens(apiBaseUrl, (await res.json()) as Tokens, fetchImpl);
}

/** Cria a sessão a partir de tokens que o app já tem (o navegador não precisa mandar a senha). */
export async function sessionFromTokens(
  apiBaseUrl: string,
  initial: Tokens,
  fetchImpl: typeof fetch = fetch,
): Promise<AgentSession> {
  const base = apiBaseUrl.replace(/\/$/, '');
  let tokens = initial;
  const meRes = await fetchImpl(base + '/auth/me', { headers: { Authorization: `Bearer ${tokens.accessToken}` } });
  if (!meRes.ok) throw new Error(`AUTH_FAILED: /auth/me respondeu ${meRes.status}`);
  const me = (await meRes.json()) as { role?: 'guardian' | 'child'; displayName?: string; name?: string };

  let inFlight: Promise<string> | null = null;
  const session: AgentSession = {
    accessToken: tokens.accessToken,
    role: me.role ?? 'guardian',
    userName: me.displayName ?? me.name ?? 'você',
    refresh: () => {
      const refreshToken = tokens.refreshToken;
      if (!refreshToken) return Promise.reject(new Error('AUTH_FAILED: sessão sem renovação, reconecte o agente'));
      return (inFlight ??= fetchImpl(base + '/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })
        .then(async (r) => {
          if (!r.ok) throw new Error(`AUTH_FAILED: /auth/refresh respondeu ${r.status}`);
          tokens = (await r.json()) as Tokens;
          session.accessToken = tokens.accessToken;
          return tokens.accessToken;
        })
        .finally(() => {
          inFlight = null;
        }));
    },
  };
  return session;
}
