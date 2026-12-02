'use client';

import {
  Activity,
  ClipboardList,
  Flag,
  HandHeart,
  Handshake,
  Package,
  UserPlus,
  UsersRound,
  UserRoundCheck,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ErrorState } from '@/components/common/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { LoanStatus } from '../../admin/types';
import { ConsoleHeading } from '../../admin/console-shell';
import {
  PerDayChart,
  StatCard,
  StatusPill,
} from '../../admin/components/widgets';
import { usePlatformCommunities, usePlatformStats } from '../hooks';

const LOAN_STATUSES: LoanStatus[] = [
  'REQUESTED',
  'APPROVED',
  'PICKED_UP',
  'OVERDUE',
  'DISPUTED',
  'RETURNED',
  'REJECTED',
  'CANCELLED',
];

export function PlatformOverview() {
  const t = useTranslations('console.platform');
  const stats = usePlatformStats();
  const communities = usePlatformCommunities();
  const s = stats.data;

  if (stats.isError)
    return <ErrorState error={stats.error} onRetry={() => stats.refetch()} />;

  const byStatus = s?.loans.byStatus ?? {};
  const maxStatus = Math.max(1, ...Object.values(byStatus).map((n) => n ?? 0));
  const statuses = LOAN_STATUSES.filter((st) => byStatus[st]);

  return (
    <div className="space-y-6">
      <ConsoleHeading
        title={t('overview.title')}
        subtitle={t('overview.subtitle')}
      />

      <div className="grid gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        <StatCard
          label={t('overview.users')}
          value={s?.users}
          icon={UsersRound}
          href="/platform/users"
        />
        <StatCard
          label={t('overview.activeUsers')}
          value={s?.activeUsers30d}
          icon={UserRoundCheck}
          hint={t('overview.last30')}
        />
        <StatCard
          label={t('overview.newUsers')}
          value={s?.newMembers7d}
          icon={UserPlus}
          hint={t('overview.last7')}
        />
        <StatCard
          label={t('overview.members')}
          value={s?.members}
          icon={Activity}
        />
        <StatCard
          label={t('overview.pending')}
          value={s?.pendingApplications}
          icon={ClipboardList}
          href="/platform/communities"
          highlight={!!s?.pendingApplications}
        />
        <StatCard
          label={t('overview.listings')}
          value={s?.activeListings}
          icon={Package}
        />
        <StatCard
          label={t('overview.reports')}
          value={s?.openReports}
          icon={Flag}
          highlight={!!s?.openReports}
        />
        <StatCard
          label={t('overview.sharePosts')}
          value={s?.openSharePosts}
          icon={HandHeart}
        />
        <StatCard
          label={t('overview.loans30')}
          value={s?.loans.last30Days}
          icon={Handshake}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <PerDayChart title={t('overview.loansPerDay')} data={s?.loans.perDay} />
        <section className="rounded-2xl border bg-card p-4 sm:p-5">
          <h2 className="mb-4 font-semibold">{t('overview.byStatus')}</h2>
          {!s ? (
            <Skeleton className="h-36 w-full" />
          ) : statuses.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t('overview.noLoans')}
            </p>
          ) : (
            <ul className="space-y-3">
              {statuses.map((st) => (
                <li key={st} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{t(`loanStatus.${st}`)}</span>
                    <span className="font-semibold tabular-nums">
                      {byStatus[st]}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={
                        st === 'DISPUTED' || st === 'OVERDUE'
                          ? 'h-full rounded-full bg-destructive/80'
                          : 'h-full rounded-full bg-primary/80'
                      }
                      style={{
                        width: `${((byStatus[st] ?? 0) / maxStatus) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <section className="rounded-2xl border bg-card p-4 sm:p-5">
          <h2 className="mb-4 font-semibold">{t('overview.topCategories')}</h2>
          {!s ? (
            <Skeleton className="h-28 w-full" />
          ) : s.topCategories.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t('overview.noCategories')}
            </p>
          ) : (
            <ol className="space-y-2">
              {s.topCategories.map((c, i) => (
                <li key={c.categoryId} className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {c.name ?? '—'}
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {t('overview.listingsCount', { count: c.listings })}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-4 sm:p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h2 className="font-semibold">{t('overview.communities')}</h2>
            <Link
              href="/platform/communities"
              className="text-sm font-medium text-primary hover:underline"
            >
              {t('overview.seeAll')}
            </Link>
          </div>
          {!communities.data ? (
            <Skeleton className="h-28 w-full" />
          ) : communities.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t('communities.empty')}
            </p>
          ) : (
            <ul className="divide-y">
              {communities.data.slice(0, 6).map((c) => (
                <li
                  key={c.id}
                  aria-label={c.name}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5"
                >
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {c.name}
                  </span>
                  <StatusPill status={c.isActive ? 'ACTIVE' : 'INACTIVE'} />
                  <span className="w-full text-sm text-muted-foreground sm:w-auto">
                    {t('overview.communityLine', {
                      members: c.stats.members,
                      pending: c.stats.pendingApplications,
                      reports: c.stats.openReports,
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
