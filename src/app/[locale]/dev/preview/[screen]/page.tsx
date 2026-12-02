import { notFound } from 'next/navigation';
import { AppTabs } from '@/components/layout/app-tabs';
import {
  MemberHeaderActions,
  MobileTabBar,
} from '@/components/layout/member-nav';
import { SiteHeader } from '@/components/layout/site-header';
import { PreviewProviders } from '@/dev/preview-providers';
import { ConversationView } from '@/features/chat/components/conversation-view';
import { MessagesShell } from '@/features/chat/components/messages-shell';
import { ListingDetailView } from '@/features/listings/components/listing-detail-view';
import { ListingForm } from '@/features/listings/components/listing-form';
import { RentalsBrowser } from '@/features/listings/components/rentals-browser';
import { LoanDetailView } from '@/features/loans/components/loan-detail-view';
import { LoansList } from '@/features/loans/components/loans-list';
import { NotificationsList } from '@/features/notifications/components/notifications-list';
import { ProfileView } from '@/features/profile/components/profile-view';
import { SharePostView } from '@/features/share/components/share-post-view';
import { ShareBoard } from '@/features/share/components/share-board';

/**
 * DEVELOPMENT ONLY: real screens rendered with sample data, to review
 * layouts at phone/desktop widths and in both themes without signing in.
 * Returns 404 in production builds.
 */
const SCREENS: Record<string, React.ReactNode> = {
  rentals: <RentalsBrowser />,
  listing: <ListingDetailView listingId="l-1" />,
  'listing-new': <ListingForm />,
  loans: <LoansList />,
  loan: <LoanDetailView loanId="loan-1" />,
  share: <ShareBoard />,
  'share-post': <SharePostView postId="s-3" />,
  inbox: (
    <MessagesShell mode="inbox">
      <div />
    </MessagesShell>
  ),
  conversation: (
    <MessagesShell mode="conversation">
      <ConversationView conversationId="conv-1" />
    </MessagesShell>
  ),
  notifications: <NotificationsList />,
  profile: <ProfileView />,
};

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ screen: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { screen } = await params;
  const content = SCREENS[screen];
  if (!content) notFound();
  return (
    <PreviewProviders>
      <SiteHeader account={<MemberHeaderActions />}>
        <div className="hidden justify-center md:flex">
          <AppTabs />
        </div>
      </SiteHeader>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 md:pt-8 md:pb-12">
        {content}
      </main>
      <MobileTabBar />
    </PreviewProviders>
  );
}
