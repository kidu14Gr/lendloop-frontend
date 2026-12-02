'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import type { AuthResult } from '@/lib/auth/types';

/** Only same-site paths are allowed as `?next=` (no open redirects). */
export function safeNext(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//')
    ? value
    : '/rentals';
}

/** Stores the session and goes where the user was heading. */
export function useFinishSignIn() {
  const { setSession } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  return useCallback(
    (result: AuthResult) => {
      setSession(result);
      router.replace(next as never);
      router.refresh();
    },
    [setSession, router, next],
  );
}
