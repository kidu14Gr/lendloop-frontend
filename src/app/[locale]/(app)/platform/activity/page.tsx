import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PlatformActivity } from '@/features/platform/components/platform-activity';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.platform');
  return { title: t('activity.metaTitle') };
}

export default function Page() {
  return <PlatformActivity />;
}
