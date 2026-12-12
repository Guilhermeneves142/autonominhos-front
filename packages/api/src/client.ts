import createClient, { type Middleware } from 'openapi-fetch';
import type { components, paths } from './schema';

/** Tipos de todos os schemas do contrato: `Schemas['Occurrence']`, `Schemas['Task']`… */
export type Schemas = components['schemas'];

/** Corpo de toda resposta de erro da API: `{ statusCode, code, message, details? }`. */
export type ApiError = Schemas['ApiError'];
/** Lista fechada de códigos (o `switch` fica tipado). */
export type ErrorCode = ApiError['code'];

export interface ApiClientOptions {
  /** Ex.: process.env.NEXT_PUBLIC_API_URL ou process.env.EXPO_PUBLIC_API_URL. */
  baseUrl: string;
  /** Devolve o token de acesso atual (responsável ou aparelho da criança), ou null. */
  getAccessToken?: () => string | null | Promise<string | null>;
  fetch?: typeof globalThis.fetch;
}

/**
 * Cliente tipado da API. Rotas, parâmetros, corpos e respostas vêm do openapi.json:
 *
 *   const api = createApiClient({ baseUrl, getAccessToken: () => session.accessToken });
 *   const { data, error } = await api.GET('/children/{childId}/agenda', {
 *     params: { path: { childId }, query: { from: '2026-12-07', to: '2026-12-13' } },
 *   });
 *   if (error) mostrar(error.message);         // error: ApiError
 *   else data.items;                           // Occurrence[]
 *
 * Use dentro dos adaptadores (ADR-0003): as telas falam com as portas, não com o cliente.
 */
export function createApiClient(options: ApiClientOptions) {
  const client = createClient<paths>({ baseUrl: options.baseUrl, fetch: options.fetch });
  if (options.getAccessToken) {
    const getToken = options.getAccessToken;
    const auth: Middleware = {
      async onRequest({ request }) {
        const token = await getToken();
        if (token) request.headers.set('Authorization', `Bearer ${token}`);
        return request;
      },
    };
    client.use(auth);
  }
  return client;
}

export type ApiClient = ReturnType<typeof createApiClient>;

/** `Idempotency-Key` para trocas e bônus: gere uma vez por intenção e reenvie a mesma no retry. */
export function newIdempotencyKey(): string {
  return globalThis.crypto.randomUUID();
}
