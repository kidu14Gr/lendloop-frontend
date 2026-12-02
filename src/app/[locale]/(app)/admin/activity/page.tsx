import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ActivityPanel } from '@/features/admin/components/activity-panel';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.admin');
  return { title: t('activity.metaTitle') };
}

export default function Page() {
  return <ActivityPanel />;
}
