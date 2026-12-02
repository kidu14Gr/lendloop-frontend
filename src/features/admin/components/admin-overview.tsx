'use client';

import {
  Activity,
  CheckCircle2,
  Flag,
  Gavel,
  HandHeart,
  Package,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Link, useRouter } from '@/i18n/navigation';
import { useAdminCommunity } from '../admin-community';
import { ConsoleHeading } from '../console-shell';
import { useCommunityStats } from '../hooks';
import { PerDayChart, StatCard } from './widgets';

export function AdminOverview() {
  const t = useTranslations('console.admin.overview');
  const router = useRouter();
  const { community, communityId, can } = useAdminCommunity();
  const allowed = can('community.insights.read');
  const stats = useCommunityStats(communityId, allowed);

  useEffect(() => {
    if (!allowed) router.replace('/admin/members');
  }, [allowed, router]);

  if (!allowed) return null;
  if (stats.isError)
    return <ErrorState error={stats.error} onRetry={() => stats.refetch()} />;

  const s = stats.data;
  const disputed = s?.loans.byStatus.DISPUTED ?? 0;
  const attention = [
    s &&
      s.pendingApplications > 0 && {
        href: '/admin/members?tab=pending',
        icon: UserPlus,
        text: t('attention.pending', { count: s.pendingApplications }),
      },
    s &&
      s.openReports > 0 && {
        href: '/admin/reports',
        icon: Flag,
        text: t('attention.reports', { count: s.openReports }),
      },
    disputed > 0 && {
      href: '/admin/disputes',
      icon: Gavel,
      text: t('attention.disputes', { count: disputed }),
    },
  ].filter(Boolean) as { href: string; icon: typeof Flag; text: string }[];

  return (
    <div className="space-y-6">
      <ConsoleHeading
        title={t('title')}
        subtitle={t('subtitle', { name: community?.name ?? '' })}
      />

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('members')}
          value={s?.members}
          icon={UsersRound}
          href="/admin/members"
        />
        <StatCard
          label={t('pending')}
          value={s?.pendingApplications}
          icon={UserPlus}
          highlight={!!s?.pendingApplications}
          href={
            s?.pendingApplications ? '/admin/members?tab=pending' : undefined
          }
        />
        <StatCard
          label={t('listings')}
          value={s?.activeListings}
          icon={Package}
        />
        <StatCard
          label={t('reports')}
          value={s?.openReports}
          icon={Flag}
          highlight={!!s?.openReports}
          href="/admin/reports"
        />
        <StatCard
          label={t('sharePosts')}
          value={s?.openSharePosts}
          icon={HandHeart}
        />
        <StatCard
          label={t('activeUsers')}
          value={s?.activeUsers30d}
          icon={Activity}
          hint={t('last30')}
        />
        <StatCard
          label={t('newMembers')}
          value={s?.newMembers7d}
          icon={UsersRound}
          hint={t('last7')}
        />
        <StatCard
          label={t('disputes')}
          value={s ? disputed : undefined}
          icon={Gavel}
          highlight={disputed > 0}
          href="/admin/disputes"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <PerDayChart title={t('loansChart')} data={s?.loans.perDay} />
        <section className="rounded-2xl border bg-card p-4 sm:p-5">
          <h2 className="mb-3 font-semibold">{t('attention.title')}</h2>
          {!s ? null : attention.length ? (
            <ul className="space-y-2">
              {attention.map(({ href, icon: Icon, text }) => (
                <li key={href}>
                  <Link
                    href={href as never}
                    className="flex items-center gap-3 rounded-xl bg-primary/[0.06] px-3 py-2.5 text-sm font-medium transition-colors hover:bg-primary/10"
                  >
                    <Icon className="size-4 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">{text}</span>
                    <span aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title={t('attention.empty')}
              className="py-8"
            />
          )}
        </section>
      </div>

      <section className="rounded-2xl border bg-card p-4 sm:p-5">
        <h2 className="mb-3 font-semibold">{t('topCategories')}</h2>
        {s && s.topCategories.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('noCategories')}</p>
        ) : (
          <ul className="space-y-3">
            {s?.topCategories.map((c) => {
              const max = Math.max(
                ...s.topCategories.map((x) => x.listings),
                1,
              );
              return (
                <li key={c.categoryId} className="space-y-1.5">
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="truncate font-medium">
                      {c.name ?? '—'}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {c.listings}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${(c.listings / max) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
