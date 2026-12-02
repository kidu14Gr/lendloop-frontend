import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PlatformOverview } from '@/features/platform/components/platform-overview';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.platform');
  return { title: t('overview.metaTitle') };
}

export default function Page() {
  return <PlatformOverview />;
}
