'use client';

import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { useAuth } from '../auth/auth-provider';
import { createApiClient } from './client';

/** API client for client components (adds the current access token). */
export function useApi() {
  const { getToken } = useAuth();
  const locale = useLocale();
  return useMemo(
    () => createApiClient({ getToken, locale }),
    [getToken, locale],
  );
}
