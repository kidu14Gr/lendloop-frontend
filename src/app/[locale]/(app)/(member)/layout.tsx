import { getLocale } from 'next-intl/server';
import { ServiceUnavailable } from '@/components/common/service-unavailable';
import { AppTabs } from '@/components/layout/app-tabs';
import {
  MemberHeaderActions,
  MobileTabBar,
} from '@/components/layout/member-nav';
import { SiteHeader } from '@/components/layout/site-header';
import type { Me } from '@/features/communities/types';
import { redirect } from '@/i18n/navigation';
import { getServerApi } from '@/lib/api/server-api';
import { RealtimeProvider } from '@/lib/realtime/realtime-provider';

/** The signed-in user, or the HTTP status (0 = API unreachable). */
async function loadMe(): Promise<{ me: Me } | { status: number }> {
  try {
    const api = await getServerApi();
    const result = await api.GET('/api/v1/me');
    if (!result.response.ok) return { status: result.response.status };
    return { me: result.data as unknown as Me };
  } catch {
    return { status: 0 };
  }
}

/**
 * Members-only area: header with the two tabs and live badges, a bottom tab
 * bar on phones, and the live event stream. Non-members go to onboarding.
 */
export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await loadMe();
  if ('me' in result) {
    const isMember = result.me.memberships.some((m) => m.status === 'ACTIVE');
    if (!isMember && result.me.platformRole !== 'SUPER_ADMIN') {
      redirect({ href: '/onboarding', locale: await getLocale() });
    }
  }

  return (
    <>
      <SiteHeader account={<MemberHeaderActions />}>
        <div className="hidden justify-center md:flex">
          <AppTabs />
        </div>
      </SiteHeader>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 md:pt-8 md:pb-12">
        {'me' in result ? (
          children
        ) : (
          <ServiceUnavailable status={result.status || undefined} />
        )}
      </main>
      <MobileTabBar />
      <RealtimeProvider />
    </>
  );
}
