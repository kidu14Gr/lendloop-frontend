import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PlatformSettings } from '@/features/platform/components/platform-settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.platform');
  return { title: t('settings.metaTitle') };
}

export default function Page() {
  return <PlatformSettings />;
}
