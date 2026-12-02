'use client';

import { History } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Select } from '@/components/ui/select';
import { useAdminCommunity } from '../admin-community';
import { ConsoleHeading } from '../console-shell';
import { useCommunityAuditLog } from '../hooks';
import type { AuditLogEntry } from '../types';
import { ListSkeleton, LoadMore, TimeAgo } from './widgets';

/** Action prefixes the API filters by (prefix match). */
const FILTERS = [
  '',
  'membership.',
  'report.',
  'invite_code.',
  'loan.',
  'community.',
  'listing',
  'share_post.',
];

export function ActivityPanel() {
  const t = useTranslations('console.admin.activity');
  const { communityId } = useAdminCommunity();
  const [action, setAction] = useState('');
  const log = useCommunityAuditLog(communityId, { action });
  const items = log.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      <div className="max-w-xs">
        <Select
          aria-label={t('filter')}
          value={action}
          onChange={(e) => setAction(e.target.value)}
        >
          {FILTERS.map((value) => (
            <option key={value} value={value}>
              {t(`filters.${value.replace(/\.$/, '') || 'all'}`)}
            </option>
          ))}
        </Select>
      </div>
      {log.isError ? (
        <ErrorState error={log.error} onRetry={() => log.refetch()} />
      ) : log.isPending ? (
        <ListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState icon={History} title={t('empty')} />
      ) : (
        <ol className="relative space-y-1 border-l pl-5">
          {items.map((entry) => (
            <AuditRow key={entry.id} entry={entry} />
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

/** Short, human detail from the entry's metadata (reason, role, outcome…). */
function metadataLine(metadata: Record<string, unknown>): string | null {
  const parts: string[] = [];
  for (const key of [
    'role',
    'from',
    'to',
    'outcome',
    'status',
    'code',
    'reason',
    'note',
    'resolution',
  ]) {
    const value = metadata[key];
    if (typeof value === 'string' || typeof value === 'number')
      parts.push(`${key}: ${value}`);
  }
  return parts.length ? parts.join(' · ') : null;
}

export function AuditRow({ entry }: { entry: AuditLogEntry }) {
  const t = useTranslations('console.admin.activity');
  const key = `actions.${entry.action}`;
  const label = t.has(key as never) ? t(key as never) : entry.action;
  const detail = metadataLine(entry.metadata ?? {});
  return (
    <li className="relative rounded-xl px-3 py-3 transition-colors hover:bg-muted/50">
      <span
        aria-hidden
        className="absolute top-5 -left-[1.6rem] size-2.5 rounded-full border-2 border-background bg-primary"
      />
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="min-w-0 text-sm">
          <span className="font-semibold">
            {entry.actor?.displayName ?? t('system')}
          </span>{' '}
          <span className="text-muted-foreground">{label}</span>
        </p>
        <span className="text-xs text-muted-foreground">
          <TimeAgo value={entry.createdAt} />
        </span>
      </div>
      <p className="mt-0.5 text-xs break-all text-muted-foreground">
        {entry.entityType}
        {entry.entityId ? ` · ${entry.entityId.slice(0, 8)}` : ''}
        {detail ? ` · ${detail}` : ''}
      </p>
    </li>
  );
}
