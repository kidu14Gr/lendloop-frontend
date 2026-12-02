import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PlatformUsers } from '@/features/platform/components/platform-users';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.platform');
  return { title: t('users.metaTitle') };
}

export default function Page() {
  return <PlatformUsers />;
}
