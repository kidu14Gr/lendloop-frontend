'use client';

import { Flag, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { useCurrentCommunity } from '@/features/communities/use-current-community';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { useAdminCommunity } from '../admin-community';
import { ConsoleHeading } from '../console-shell';
import { useReportAction, useReports } from '../hooks';
import type { ReportStatus, ReportTargetType, ReportView } from '../types';
import {
  ListSkeleton,
  LoadMore,
  Person,
  ReasonDialog,
  StatusPill,
  TimeAgo,
} from './widgets';

type Tab = 'open' | 'resolved' | 'dismissed';
const TAB_STATUS: Record<Tab, ReportStatus | undefined> = {
  open: undefined,
  resolved: 'RESOLVED',
  dismissed: 'DISMISSED',
};
/** Targets whose content can be taken down when resolving. */
const REMOVABLE: ReportTargetType[] = [
  'LISTING',
  'SHARE_POST',
  'MESSAGE',
  'REVIEW',
];

export function ReportsPanel() {
  const t = useTranslations('console.admin.reports');
  const [tab, setTab] = useState<Tab>('open');
  const { communityId } = useAdminCommunity();
  const reports = useReports(communityId, { status: TAB_STATUS[tab] });
  const items = reports.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      <Segmented
        label={t('tabsLabel')}
        value={tab}
        onChange={setTab}
        options={(Object.keys(TAB_STATUS) as Tab[]).map((value) => ({
          value,
          label: t(`tabs.${value}`),
        }))}
      />
      {reports.isError ? (
        <ErrorState error={reports.error} onRetry={() => reports.refetch()} />
      ) : reports.isPending ? (
        <ListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={tab === 'open' ? ShieldCheck : Flag}
          title={t(`empty.${tab}`)}
          body={tab === 'open' ? t('emptyOpenBody') : undefined}
        />
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
        </ul>
      )}
      <LoadMore
        hasNextPage={reports.hasNextPage}
        isFetchingNextPage={reports.isFetchingNextPage}
        fetchNextPage={reports.fetchNextPage}
      />
    </div>
  );
}

/** The most telling text captured when the report was made. */
function snapshotPreview(snapshot: ReportView['snapshot']) {
  if (!snapshot) return { title: null, body: null };
  const pick = (...keys: string[]) => {
    for (const key of keys) {
      const value = snapshot[key];
      if (typeof value === 'string' && value.trim()) return value;
    }
    return null;
  };
  return {
    title: pick('title', 'listingTitle', 'displayName'),
    body: pick('body', 'description', 'comment'),
  };
}

function ReportCard({ report: r }: { report: ReportView }) {
  const t = useTranslations('console.admin.reports');
  const errorMessage = useErrorMessage();
  const { communityId } = useAdminCommunity();
  const action = useReportAction(communityId);
  const [dialog, setDialog] = useState<'resolve' | 'dismiss' | null>(null);
  const [removeContent, setRemoveContent] = useState(false);
  const { me } = useCurrentCommunity();
  const open = r.status === 'OPEN' || r.status === 'REVIEWING';
  // Reports about my own content go to another moderator.
  const aboutMe = Boolean(me) && r.snapshot?.authorId === me?.id;
  const preview = snapshotPreview(r.snapshot);
  const rating = r.snapshot?.rating;
  const label = preview.title ?? t(`targets.${r.targetType}`);

  return (
    <li aria-label={label} className="rounded-2xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="destructive">{t(`reasons.${r.reason}`)}</Badge>
        <Badge variant="outline">{t(`targets.${r.targetType}`)}</Badge>
        <StatusPill status={r.status} />
        {!!r.openReportsOnTarget && r.openReportsOnTarget > 1 && (
          <Badge variant="default">
            {t('onTarget', { count: r.openReportsOnTarget })}
          </Badge>
        )}
        <span className="ml-auto text-xs text-muted-foreground">
          <TimeAgo value={r.createdAt} />
        </span>
      </div>

      <blockquote className="mt-3 rounded-xl border-l-4 border-primary/40 bg-muted/50 px-3 py-2 text-sm">
        <p className="font-semibold break-words">{label}</p>
        {preview.body && (
          <p className="mt-1 line-clamp-3 break-words text-muted-foreground">
            {preview.body}
          </p>
        )}
        {typeof rating === 'number' && (
          <p className="mt-1 text-muted-foreground">
            {t('rating', { rating })}
          </p>
        )}
      </blockquote>

      {r.description && (
        <p className="mt-3 text-sm break-words">
          <span className="font-medium">{t('reporterSays')}</span>{' '}
          {r.description}
        </p>
      )}
      <div className="mt-3">
        <Person
          name={r.reporter.displayName}
          avatarUrl={r.reporter.avatarUrl}
          sub={t('reportedBy')}
        />
      </div>

      {!open && (
        <div className="mt-3 rounded-xl bg-muted/50 p-3 text-sm">
          <p className="font-medium">
            {t('closedBy', { name: r.resolvedBy?.displayName ?? '—' })}{' '}
            <span className="font-normal text-muted-foreground">
              <TimeAgo value={r.resolvedAt} />
            </span>
          </p>
          {r.resolution && (
            <p className="mt-1 break-words text-muted-foreground">
              {r.resolution}
            </p>
          )}
        </div>
      )}

      {open && aboutMe && (
        <p className="mt-4 text-sm text-muted-foreground">{t('aboutYou')}</p>
      )}
      {open && !aboutMe && (
        <div className="mt-4 flex flex-wrap gap-2">
          {r.status === 'OPEN' && (
            <Button
              size="sm"
              variant="outline"
              disabled={action.isPending}
              onClick={() =>
                action
                  .mutateAsync({ reportId: r.id, action: 'review' })
                  .then(() => toast.success(t('markedReviewing')))
                  .catch((e: unknown) => toast.error(errorMessage(e)))
              }
            >
              {t('markReviewing')}
            </Button>
          )}
          <Button size="sm" onClick={() => setDialog('resolve')}>
            {t('resolve')}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDialog('dismiss')}
          >
            {t('dismiss')}
          </Button>
        </div>
      )}

      <ReasonDialog
        open={dialog === 'resolve'}
        onOpenChange={(next) => {
          setDialog(next ? 'resolve' : null);
          if (!next) setRemoveContent(false);
        }}
        title={t('resolveTitle')}
        description={t('resolveBody')}
        reasonLabel={t('resolution')}
        reasonRequired
        confirmLabel={t('resolve')}
        onConfirm={(resolution) =>
          action
            .mutateAsync({
              reportId: r.id,
              action: 'resolve',
              resolution,
              removeContent,
            })
            .then(() => toast.success(t('resolved')))
        }
      >
        {REMOVABLE.includes(r.targetType) && (
          <label className="flex items-start gap-3 rounded-xl border p-3 text-sm">
            <input
              type="checkbox"
              checked={removeContent}
              onChange={(e) => setRemoveContent(e.target.checked)}
              className="mt-0.5 size-4 accent-destructive"
            />
            <span>
              <span className="font-medium">{t('removeContent')}</span>
              <span className="block text-muted-foreground">
                {t('removeContentHint')}
              </span>
            </span>
          </label>
        )}
      </ReasonDialog>
      <ReasonDialog
        open={dialog === 'dismiss'}
        onOpenChange={(next) => setDialog(next ? 'dismiss' : null)}
        title={t('dismissTitle')}
        description={t('dismissBody')}
        reasonLabel={t('dismissNote')}
        confirmLabel={t('dismiss')}
        onConfirm={(resolution) =>
          action
            .mutateAsync({
              reportId: r.id,
              action: 'dismiss',
              resolution: resolution || undefined,
            })
            .then(() => toast.success(t('dismissed')))
        }
      />
    </li>
  );
}
