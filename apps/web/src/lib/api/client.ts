// Cliente da API e sessão deste navegador (responsável ou aparelho pareado da criança).
// Sem NEXT_PUBLIC_API_URL a Web segue em modo demo (dados do @app/store).
import { createApiClient, type ApiClient, type ErrorCode, type Schemas } from "@app/api";
import { useApp } from "@/lib/store";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const apiEnabled = API_URL !== "";

const SESSION_KEY = "autonominhos-session";

type Tokens = Schemas["Tokens"];
export type SessionRole = Schemas["User"]["role"];
/** O papel fica junto dos tokens só para escolher a tela; quem manda é a API. Sessão antiga, sem papel, é de responsável. */
type Session = Tokens & { role?: SessionRole };

function readTokens(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}

export const hasSession = () => readTokens() !== null;

/** Token de acesso válido para quem usa a sessão fora do `api` (o agente). Renova antes se preciso. */
export async function freshAccessToken(): Promise<string | null> {
  if (!hasSession()) return null;
  await api.GET("/auth/me"); // se o token venceu, o fetch com renovação troca o par
  return readTokens()?.accessToken ?? null;
}
export function sessionRole(): SessionRole | null {
  const session = readTokens();
  return session && (session.role ?? "guardian");
}
const saveSession = (tokens: Tokens, role: SessionRole) =>
  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ ...tokens, role } satisfies Session));
const clearSession = () => window.localStorage.removeItem(SESSION_KEY);

// O refresh token é de uso único: pedidos simultâneos com 401 dividem a mesma renovação.
let refreshing: Promise<Tokens | null> | null = null;

function refreshSession() {
  refreshing ??= (async () => {
    const current = readTokens();
    if (!current) return null;
    const { data } = await createApiClient({ baseUrl: API_URL }).POST("/auth/refresh", {
      body: { refreshToken: current.refreshToken },
    });
    if (data) saveSession(data, current.role ?? "guardian");
    else clearSession();
    return data ?? null;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

// Recarga completa de propósito: descarta o cache da sessão que expirou.
function backToLogin(role: SessionRole | null) {
  clearSession();
  // Aparelho desconectado não guarda nada da criança. O do responsável só precisa entrar de novo: os dados dele ficam.
  if (role === "child") useApp.persist.clearStorage();
  window.location.assign(role === "child" ? "/pair?disconnected=1" : "/login");
}

const fetchWithRefresh = async (input: RequestInfo | URL, init?: RequestInit) => {
  const request = new Request(input, init);
  const retry = request.clone();
  // Antes da chamada: outro pedido com 401 pode encerrar a sessão enquanto este espera.
  const role = sessionRole();
  const response = await fetch(request);
  if (response.status !== 401) return response;
  const tokens = role ? await refreshSession() : null;
  if (!tokens) {
    backToLogin(role);
    return response;
  }
  retry.headers.set("Authorization", `Bearer ${tokens.accessToken}`);
  const second = await fetch(retry);
  // Token renovado e ainda recusado (a conta deixou de existir, o aparelho foi desconectado): não adianta insistir.
  if (second.status === 401) backToLogin(role);
  return second;
};

export const api: ApiClient = createApiClient({
  baseUrl: API_URL,
  getAccessToken: () => readTokens()?.accessToken ?? null,
  fetch: fetchWithRefresh,
});

/** Erro respondido pela API: `message` já vem em pt-BR para mostrar; `status` e `code` servem para decidir o que fazer. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly code?: ErrorCode,
  ) {
    super(message);
  }
}

/** Desembrulha a resposta: devolve os dados ou lança a mensagem da API (já em pt-BR). */
export async function unwrap<T>(
  call: Promise<{ data?: T; error?: { message: string; statusCode?: number; code?: ErrorCode } }>,
): Promise<T> {
  const { data, error } = await call.catch(() => {
    throw new Error("Não consegui falar com o servidor. Confira se a API está no ar.");
  });
  if (error) throw new ApiError(error.message, error.statusCode, error.code);
  return data as T;
}

// Rotas abertas usam um cliente sem renovação: ali não há sessão, e o 401 do login é "senha errada".
const openApi = createApiClient({ baseUrl: API_URL });

async function startSession(call: Promise<{ data?: Tokens; error?: { message: string; code?: ErrorCode } }>, role: SessionRole) {
  const tokens = await unwrap(call);
  saveSession(tokens, role);
}

export const signIn = (body: Schemas["SignIn"]) => startSession(openApi.POST("/auth/sign-in", { body }), "guardian");
export const signUp = (body: Schemas["SignUp"]) => startSession(openApi.POST("/auth/sign-up", { body }), "guardian");
export const acceptInvite = (body: Schemas["AcceptInvite"]) => startSession(openApi.POST("/invites/accept", { body }), "guardian");
export const claimPairing = (body: Schemas["ClaimPairing"]) => startSession(openApi.POST("/device-pairings/claim", { body }), "child");
export const lookupInvite = (token: string) => unwrap(openApi.POST("/invites/lookup", { body: { token } }));

export async function signOut() {
  const tokens = readTokens();
  clearSession();
  if (!tokens) return;
  await createApiClient({ baseUrl: API_URL, getAccessToken: () => tokens.accessToken })
    .POST("/auth/sign-out", { body: { refreshToken: tokens.refreshToken } })
    .catch(() => {}); // a sessão local já saiu; sem rede, o token expira sozinho
}
