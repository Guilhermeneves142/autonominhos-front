import createClient, { type Middleware } from 'openapi-fetch';
import type { components, paths } from './schema';

/** Types of all the contract's schemas: `Schemas['Occurrence']`, `Schemas['Task']`… */
export type Schemas = components['schemas'];

/** Body of every API error response: `{ statusCode, code, message, details? }`. */
export type ApiError = Schemas['ApiError'];
/** Closed list of codes (the `switch` stays typed). */
export type ErrorCode = ApiError['code'];

export interface ApiClientOptions {
  /** E.g.: process.env.NEXT_PUBLIC_API_URL or process.env.EXPO_PUBLIC_API_URL. */
  baseUrl: string;
  /** Returns the current access token (guardian or the child's device), or null. */
  getAccessToken?: () => string | null | Promise<string | null>;
  fetch?: typeof globalThis.fetch;
}

/**
 * Typed API client. Routes, parameters, bodies and responses come from openapi.json:
 *
 *   const api = createApiClient({ baseUrl, getAccessToken: () => session.accessToken });
 *   const { data, error } = await api.GET('/children/{childId}/agenda', {
 *     params: { path: { childId }, query: { from: '2026-12-07', to: '2026-12-13' } },
 *   });
 *   if (error) show(error.message);            // error: ApiError
 *   else data.items;                           // Occurrence[]
 *
 * Use it inside the adapters (ADR-0003): screens talk to the ports, not to the client.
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

/** `Idempotency-Key` for redemptions and bonuses: generate it once per intent and resend the same one on retry. */
export function newIdempotencyKey(): string {
  return globalThis.crypto.randomUUID();
}
