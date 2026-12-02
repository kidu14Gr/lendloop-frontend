'use client';

import { useTranslations } from 'next-intl';
import { ApiError } from './errors';

/** Turns any thrown error into a translated, user-facing sentence. */
export function useErrorMessage() {
  const t = useTranslations('errors');
  return (error: unknown): string => {
    if (error instanceof ApiError) {
      if (!t.has(error.code as never)) return t('generic');
      const values = Object.fromEntries(
        Object.entries(error.params ?? {}).filter(
          ([, v]) => typeof v === 'string' || typeof v === 'number',
        ),
      ) as Record<string, string | number>;
      return t(error.code as never, values as never);
    }
    if (error instanceof TypeError) return t('network');
    return t('generic');
  };
}

/** Field errors from a VALIDATION_FAILED response, keyed by field name. */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !error.details) return {};
  return Object.fromEntries(error.details.map((d) => [d.field, d.message]));
}
