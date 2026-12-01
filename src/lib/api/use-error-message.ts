'use client';

import { useTranslations } from 'next-intl';
import { ApiError } from './errors';

/** Turns any thrown error into a translated, user-facing sentence. */
export function useErrorMessage() {
  const t = useTranslations('errors');
  return (error: unknown): string => {
    if (error instanceof ApiError) {
      return t.has(error.code as never) ? t(error.code as never) : t('generic');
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
