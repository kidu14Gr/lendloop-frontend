'use client';

import { Bell, BellRing, CheckCheck } from 'lucide-react';
import { useFormatter, useNow, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useMarkNotificationRead, useNotifications } from '../hooks';
import { useWebPush } from '../use-web-push';

export function NotificationsList() {
  const t = useTranslations('notificationsPage');
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const router = useRouter();
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();
  const push = useWebPush();
  const items = notifications.data?.pages.flatMap((p) => p.items) ?? [];
  const hasUnread = items.some((n) => !n.read);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
        {hasUnread && (
          <Button
            variant="ghost"
            size="sm"
            disabled={markRead.isPending}
            onClick={() => markRead.mutate('all')}
          >
            <CheckCheck />
            {t('markAll')}
          </Button>
        )}
      </div>

      {push.available && !push.subscribed && (
        <div className="flex flex-col gap-3 rounded-2xl border bg-gradient-to-r from-primary/10 to-accent/10 p-4 sm:flex-row sm:items-center">
          <BellRing className="size-6 shrink-0 text-primary" />
          <p className="flex-1 text-sm">{t('pushPrompt')}</p>
          <Button
            size="sm"
            disabled={push.enable.isPending}
            onClick={() =>
              push.enable.mutate(undefined, {
                onSuccess: () => toast.success(t('pushOn')),
                onError: () => toast.error(t('pushFailed')),
              })
            }
          >
            {push.enable.isPending && <Spinner />}
            {t('pushEnable')}
          </Button>
        </div>
      )}

      {notifications.isError ? (
        <ErrorState
          error={notifications.error}
          onRetry={() => notifications.refetch()}
        />
      ) : notifications.isPending ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title={t('empty')} body={t('emptyBody')} />
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
          {items.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  if (!n.read) markRead.mutate(n.id);
                  router.push(n.path as never);
                }}
                className={cn(
                  'flex w-full gap-3 p-4 text-left transition-colors hover:bg-muted/60',
                  !n.read && 'bg-primary/5',
                )}
              >
                <span
                  className={cn(
                    'mt-1.5 size-2.5 shrink-0 rounded-full',
                    n.read ? 'bg-transparent' : 'bg-primary',
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className={cn('block', !n.read && 'font-semibold')}>
                    {n.title}
                  </span>
                  {n.body && (
                    <span className="block text-sm text-muted-foreground">
                      {n.body}
                    </span>
                  )}
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {format.relativeTime(new Date(n.createdAt), now)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {notifications.hasNextPage && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            disabled={notifications.isFetchingNextPage}
            onClick={() => void notifications.fetchNextPage()}
          >
            {notifications.isFetchingNextPage && <Spinner />}
            {t('more')}
          </Button>
        </div>
      )}
    </div>
  );
}
