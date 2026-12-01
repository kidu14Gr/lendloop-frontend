'use client';

import { useAuth } from '@clerk/nextjs';
import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { createApiClient } from './client';

/** API client for client components (signed in with the current Clerk session). */
export function useApi() {
  const { getToken } = useAuth();
  const locale = useLocale();
  return useMemo(
    () => createApiClient({ getToken: () => getToken(), locale }),
    [getToken, locale],
  );
}
