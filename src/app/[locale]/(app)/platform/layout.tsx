import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { PlatformConsole } from '@/features/platform/components/platform-console';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console');
  return {
    title: {
      template: `%s · ${t('platformTitle')}`,
      default: t('platformTitle'),
    },
    robots: { index: false },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <PlatformConsole>{children}</PlatformConsole>
    </>
  );
}
