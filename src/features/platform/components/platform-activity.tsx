'use client';

import { History } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import type { AuditLogEntry } from '../../admin/types';
import { ConsoleHeading } from '../../admin/console-shell';
import {
  ListSkeleton,
  LoadMore,
  TimeAgo,
} from '../../admin/components/widgets';
import { usePlatformAuditLog, usePlatformCommunities } from '../hooks';

const PREFIXES = [
  'user.',
  'setting.',
  'community.',
  'membership.',
  'invite_code.',
  'report.',
  'loan.',
  'category.',
  'catalog_item.',
  'listing.',
  'share_post.',
  'payment.',
  'auth.',
] as const;

/** Short human summary of the useful metadata fields. */
function summary(meta: Record<string, unknown>): string {
  const parts: string[] = [];
  for (const key of [
    'key',
    'status',
    'role',
    'platformRole',
    'outcome',
    'reason',
    'resolution',
    'note',
  ]) {
    const v = meta[key];
    if (typeof v === 'string' || typeof v === 'number') parts.push(String(v));
  }
  return parts.join(' · ');
}

export function PlatformActivity() {
  const t = useTranslations('console.platform.activity');
  const [action, setAction] = useState('');
  const [communityId, setCommunityId] = useState('');
  const log = usePlatformAuditLog({ action, communityId });
  const communities = usePlatformCommunities();
  const names = useMemo(
    () => new Map((communities.data ?? []).map((c) => [c.id, c.name])),
    [communities.data],
  );
  const rows = log.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
        <Select
          aria-label={t('actionFilter')}
          value={action}
          onChange={(e) => setAction(e.target.value)}
        >
          <option value="">{t('allActions')}</option>
          {PREFIXES.map((p) => (
            <option key={p} value={p}>
              {t(`groups.${p.slice(0, -1)}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('communityFilter')}
          value={communityId}
          onChange={(e) => setCommunityId(e.target.value)}
        >
          <option value="">{t('allCommunities')}</option>
          {(communities.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      {log.isError ? (
        <ErrorState error={log.error} onRetry={() => log.refetch()} />
      ) : log.isPending ? (
        <ListSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState icon={History} title={t('empty')} body={t('emptyBody')} />
      ) : (
        <ol className="relative space-y-3 border-l pl-5 sm:pl-6">
          {rows.map((entry) => (
            <ActivityRow
              key={entry.id}
              entry={entry}
              communityName={
                entry.communityId ? names.get(entry.communityId) : undefined
              }
            />
          ))}
        </ol>
      )}
      <LoadMore
        hasNextPage={log.hasNextPage}
        isFetchingNextPage={log.isFetchingNextPage}
        fetchNextPage={log.fetchNextPage}
      />
    </div>
  );
}

function ActivityRow({
  entry,
  communityName,
}: {
  entry: AuditLogEntry;
  communityName?: string;
}) {
  const t = useTranslations('console.platform.activity');
  const key = `actions.${entry.action.replace(/\./g, '_')}`;
  const label = t.has(key as never) ? t(key as never) : entry.action;
  const detail = summary(entry.metadata ?? {});
  return (
    <li aria-label={label} className="relative">
      <span
        className="absolute top-2 -left-[1.69rem] size-2.5 rounded-full bg-primary ring-4 ring-background sm:-left-[1.94rem]"
        aria-hidden
      />
      <div className="rounded-xl border bg-card p-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium">{label}</span>
          <Badge variant="outline">{entry.entityType}</Badge>
          {communityName && <Badge variant="secondary">{communityName}</Badge>}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {entry.actor?.displayName ?? t('system')} ·{' '}
          <TimeAgo value={entry.createdAt} />
        </p>
        {detail && <p className="mt-1 text-sm break-words">{detail}</p>}
      </div>
    </li>
  );
}
