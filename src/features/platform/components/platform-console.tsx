'use client';

import {
  Activity,
  Building2,
  LayoutDashboard,
  Library,
  SlidersHorizontal,
  UsersRound,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ConsoleGate } from '../../admin/components/console-gate';
import { ConsoleShell } from '../../admin/console-shell';

/** Platform console (super admins only). */
export function PlatformConsole({ children }: { children: React.ReactNode }) {
  const t = useTranslations('console');
  return (
    <ConsoleGate allowed={(me) => me.platformRole === 'SUPER_ADMIN'}>
      {() => (
        <ConsoleShell
          id="platform"
          nav={[
            {
              href: '/platform',
              label: t('nav.overview'),
              icon: LayoutDashboard,
              exact: true,
            },
            {
              href: '/platform/users',
              label: t('nav.users'),
              icon: UsersRound,
            },
            {
              href: '/platform/communities',
              label: t('nav.communities'),
              icon: Building2,
            },
            {
              href: '/platform/catalog',
              label: t('nav.catalog'),
              icon: Library,
            },
            {
              href: '/platform/settings',
              label: t('nav.platformSettings'),
              icon: SlidersHorizontal,
            },
            {
              href: '/platform/activity',
              label: t('nav.activity'),
              icon: Activity,
            },
          ]}
          header={
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                {t('platformConsole')}
              </p>
              <p className="text-lg font-bold">LendLoop</p>
              <Link
                href="/admin"
                className="inline-block text-sm font-medium text-primary hover:underline"
              >
                {t('toCommunity')} →
              </Link>
            </div>
          }
        >
          {children}
        </ConsoleShell>
      )}
    </ConsoleGate>
  );
}
