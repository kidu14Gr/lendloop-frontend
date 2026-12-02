import { AppTabs } from '@/components/layout/app-tabs';
import {
  MemberHeaderActions,
  MobileTabBar,
} from '@/components/layout/member-nav';
import { SiteHeader } from '@/components/layout/site-header';
import { MemberGate } from '@/features/communities/components/member-gate';
import { RealtimeProvider } from '@/lib/realtime/realtime-provider';

/**
 * Members-only area: header with the two tabs and live badges, a bottom tab
 * bar on phones, and the live event stream. MemberGate sends non-members to onboarding.
 */
export default function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader account={<MemberHeaderActions />}>
        <div className="hidden justify-center md:flex">
          <AppTabs />
        </div>
      </SiteHeader>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 md:pt-8 md:pb-12">
        <MemberGate>{children}</MemberGate>
      </main>
      <MobileTabBar />
      <RealtimeProvider />
    </>
  );
}
