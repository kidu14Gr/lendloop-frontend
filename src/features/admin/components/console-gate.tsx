'use client';

import { ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import { useMe } from '../../communities/hooks';
import type { Me } from '../../communities/types';

/**
 * Admin consoles: waits for the session, sends signed-out visitors to
 * sign-in, and shows "no access" when `allowed(me)` is false. The API
 * enforces every permission again; this only decides what to show.
 */
export function ConsoleGate({
  allowed,
  children,
}: {
  allowed: (me: Me) => boolean;
  children: (me: Me) => React.ReactNode;
}) {
  const t = useTranslations('console');
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const me = useMe();

  useEffect(() => {
    if (status === 'signedOut')
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  if (status === 'signedIn' && me.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <ErrorState error={me.error} onRetry={() => me.refetch()} />
      </div>
    );
  }
  if (status !== 'signedIn' || !me.data) {
    return (
      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-8 sm:px-6 lg:grid-cols-[15rem_1fr] lg:gap-10">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-9 w-56" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (!allowed(me.data)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState
          icon={ShieldAlert}
          title={t('noAccess.title')}
          body={t('noAccess.body')}
          action={
            <Button asChild>
              <Link href="/rentals">{t('noAccess.back')}</Link>
            </Button>
          }
        />
      </div>
    );
  }
  return children(me.data);
}
