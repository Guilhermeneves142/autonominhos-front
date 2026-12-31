// Cliente da API e sessão do responsável.
// Sem NEXT_PUBLIC_API_URL a Web segue em modo demo (dados do @app/store).
import { createApiClient, type ApiClient, type Schemas } from "@app/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const apiEnabled = API_URL !== "";

const SESSION_KEY = "autonominhos-session";

type Tokens = Schemas["Tokens"];

function readTokens(): Tokens | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Tokens) : null;
}

export const hasSession = () => readTokens() !== null;

/** Token de acesso válido para quem usa a sessão fora do `api` (o agente). Renova antes se preciso. */
export async function freshAccessToken(): Promise<string | null> {
  if (!hasSession()) return null;
  await api.GET("/auth/me"); // se o token venceu, o fetch com renovação troca o par
  return readTokens()?.accessToken ?? null;
}
const saveSession = (tokens: Tokens) => window.localStorage.setItem(SESSION_KEY, JSON.stringify(tokens));
const clearSession = () => window.localStorage.removeItem(SESSION_KEY);

// O refresh token é de uso único: pedidos simultâneos com 401 dividem a mesma renovação.
let refreshing: Promise<Tokens | null> | null = null;

function refreshSession() {
  refreshing ??= (async () => {
    const current = readTokens();
    if (!current) return null;
    const { data, response } = await createApiClient({ baseUrl: API_URL }).POST("/auth/refresh", {
      body: { refreshToken: current.refreshToken },
    });
    if (data) saveSession(data);
    else if (response.status === 401) clearSession();
    // Só o 401 diz que a sessão acabou. Num 500 ou 503 ela continua valendo: avisa e tenta de novo depois.
    else throw new Error("Não consegui renovar sua sessão agora. Tente de novo em instantes.");
    return data ?? null;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

// Recarga completa de propósito: descarta o cache da sessão que expirou.
function backToLogin() {
  clearSession();
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/login");
}

const fetchWithRefresh = async (input: RequestInfo | URL, init?: RequestInit) => {
  const request = new Request(input, init);
  const retry = request.clone();
  const response = await fetch(request);
  if (response.status !== 401) return response;
  const tokens = hasSession() ? await refreshSession() : null;
  if (!tokens) {
    backToLogin();
    return response;
  }
  retry.headers.set("Authorization", `Bearer ${tokens.accessToken}`);
  const second = await fetch(retry);
  // Token renovado e ainda recusado (ex.: a conta deixou de existir): não adianta insistir.
  if (second.status === 401) backToLogin();
  return second;
};

export const api: ApiClient = createApiClient({
  baseUrl: API_URL,
  getAccessToken: () => readTokens()?.accessToken ?? null,
  fetch: fetchWithRefresh,
});

/** Erro respondido pela API: a mensagem já vem em pt-BR. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

/** Desembrulha a resposta: devolve os dados ou lança a mensagem da API (já em pt-BR). */
export async function unwrap<T>(call: Promise<{ data?: T; error?: { message: string; statusCode?: number } }>): Promise<T> {
  const { data, error } = await call.catch(() => {
    throw new Error("Não consegui falar com o servidor. Confira se a API está no ar.");
  });
  if (error) throw new ApiError(error.message, error.statusCode);
  return data as T;
}

export async function signIn(email: string, password: string) {
  clearSession();
  // Cliente sem renovação: aqui o 401 é "senha errada".
  const tokens = await unwrap(createApiClient({ baseUrl: API_URL }).POST("/auth/sign-in", { body: { email, password } }));
  saveSession(tokens);
}

export async function signOut() {
  const tokens = readTokens();
  clearSession();
  if (!tokens) return;
  await createApiClient({ baseUrl: API_URL, getAccessToken: () => tokens.accessToken })
    .POST("/auth/sign-out", { body: { refreshToken: tokens.refreshToken } })
    .catch(() => {}); // a sessão local já saiu; sem rede, o token expira sozinho
}
