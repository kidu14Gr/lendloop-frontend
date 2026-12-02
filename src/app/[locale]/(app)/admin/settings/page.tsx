import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CommunitySettingsPanel } from '@/features/admin/components/community-settings-panel';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.admin');
  return { title: t('settings.metaTitle') };
}

export default function Page() {
  return <CommunitySettingsPanel />;
}
