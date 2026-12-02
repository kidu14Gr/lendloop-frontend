'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/common/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import { useMe } from '../hooks';

/**
 * Members-only content: waits for the session, sends signed-out visitors to
 * sign-in and people without an active membership to onboarding.
 */
export function MemberGate({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const me = useMe();
  const isMember =
    me.data?.memberships.some((m) => m.status === 'ACTIVE') ||
    me.data?.platformRole === 'SUPER_ADMIN';

  useEffect(() => {
    if (status === 'signedOut')
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
    else if (me.data && !isMember) router.replace('/onboarding');
  }, [status, me.data, isMember, router, pathname]);

  if (status === 'signedIn' && me.isError)
    return <ErrorState error={me.error} onRetry={() => me.refetch()} />;
  if (status !== 'signedIn' || !me.data || !isMember) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-12 w-full rounded-full" />
        <div className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }
  return children;
}
