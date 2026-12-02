import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PlatformCatalog } from '@/features/platform/components/platform-catalog';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.platform');
  return { title: t('catalog.metaTitle') };
}

export default function Page() {
  return <PlatformCatalog />;
}
