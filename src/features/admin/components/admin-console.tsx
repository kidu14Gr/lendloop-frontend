'use client';

import {
  Activity,
  Gavel,
  Flag,
  LayoutDashboard,
  Settings2,
  Ticket,
  UsersRound,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Select } from '@/components/ui/select';
import { Link } from '@/i18n/navigation';
import {
  AdminCommunityProvider,
  adminOptions,
  useAdminCommunity,
} from '../admin-community';
import { type ConsoleNavItem, ConsoleShell } from '../console-shell';
import { useCommunityStats } from '../hooks';
import { ConsoleGate } from './console-gate';

/** Community console (moderators and admins of a neighborhood, plus super admins). */
export function AdminConsole({ children }: { children: React.ReactNode }) {
  return (
    <ConsoleGate
      allowed={(me) =>
        me.platformRole === 'SUPER_ADMIN' || adminOptions(me).length > 0
      }
    >
      {(me) => (
        <AdminCommunityProvider me={me}>
          <AdminShell>{children}</AdminShell>
        </AdminCommunityProvider>
      )}
    </ConsoleGate>
  );
}

function AdminShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations('console');
  const { me, options, community, communityId, select, can } =
    useAdminCommunity();
  const stats = useCommunityStats(communityId, can('community.insights.read'));
  const disputed = stats.data?.loans.byStatus.DISPUTED;

  const nav: (ConsoleNavItem & { permission: string })[] = [
    {
      href: '/admin',
      label: t('nav.overview'),
      icon: LayoutDashboard,
      exact: true,
      permission: 'community.insights.read',
    },
    {
      href: '/admin/members',
      label: t('nav.members'),
      icon: UsersRound,
      count: stats.data?.pendingApplications,
      permission: 'members.read',
    },
    {
      href: '/admin/reports',
      label: t('nav.reports'),
      icon: Flag,
      count: stats.data?.openReports,
      permission: 'reports.manage',
    },
    {
      href: '/admin/disputes',
      label: t('nav.disputes'),
      icon: Gavel,
      count: disputed,
      permission: 'loans.resolve_disputes',
    },
    {
      href: '/admin/invites',
      label: t('nav.invites'),
      icon: Ticket,
      permission: 'invites.manage',
    },
    {
      href: '/admin/settings',
      label: t('nav.settings'),
      icon: Settings2,
      permission: 'community.settings.manage',
    },
    {
      href: '/admin/activity',
      label: t('nav.activity'),
      icon: Activity,
      permission: 'community.insights.read',
    },
  ];

  return (
    <ConsoleShell
      id="admin"
      nav={nav.filter((item) => can(item.permission))}
      header={
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            {t('communityConsole')}
          </p>
          {options.length > 1 ? (
            <Select
              aria-label={t('pickCommunity')}
              value={communityId}
              onChange={(e) => select(e.target.value)}
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </Select>
          ) : (
            <p className="truncate text-lg font-bold">
              {community?.name ?? t('noCommunities')}
            </p>
          )}
          {me.platformRole === 'SUPER_ADMIN' && (
            <Link
              href="/platform"
              className="inline-block text-sm font-medium text-primary hover:underline"
            >
              {t('toPlatform')} →
            </Link>
          )}
        </div>
      }
    >
      {community ? (
        children
      ) : (
        <p className="text-muted-foreground">{t('noCommunitiesBody')}</p>
      )}
    </ConsoleShell>
  );
}
