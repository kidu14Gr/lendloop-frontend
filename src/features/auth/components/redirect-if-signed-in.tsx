'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import { safeNext } from '../use-finish-sign-in';

/** Auth pages bounce signed-in visitors to where they were heading. */
export function RedirectIfSignedIn() {
  const { status } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    if (status === 'signedIn')
      router.replace(safeNext(params.get('next')) as never);
  }, [status, router, params]);
  return null;
}
