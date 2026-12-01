import 'server-only';
import { auth } from '@clerk/nextjs/server';
import { getLocale } from 'next-intl/server';
import { createApiClient } from './client';

/** API client for server components and server actions. */
export async function getServerApi() {
  const { getToken } = await auth();
  const locale = await getLocale();
  return createApiClient({ getToken: () => getToken(), locale });
}
