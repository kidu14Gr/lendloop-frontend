import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminOverview } from '@/features/admin/components/admin-overview';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.admin');
  return { title: t('overview.metaTitle') };
}

export default function Page() {
  return <AdminOverview />;
}
