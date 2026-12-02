import createClient, { type Client } from 'openapi-fetch';
import { env } from '../env';
import type { paths } from './schema';

export type ApiClient = Client<paths>;

/**
 * Typed client for the LendLoop API (types generated from its OpenAPI
 * document: `npm run api:types`). Adds the Clerk session token and the UI
 * language to every request.
 */
export function createApiClient(options: {
  getToken: () => Promise<string | null>;
  locale: string;
}): ApiClient {
  // Generated paths already include `/api/v1/...`.
  const client = createClient<paths>({
    baseUrl: env.NEXT_PUBLIC_API_URL,
    credentials: 'include',
  });
  client.use({
    async onRequest({ request }) {
      const token = await options.getToken();
      if (token) request.headers.set('Authorization', `Bearer ${token}`);
      request.headers.set('Accept-Language', options.locale);
      return request;
    },
  });
  return client;
}
