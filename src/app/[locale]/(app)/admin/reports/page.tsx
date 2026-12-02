import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ReportsPanel } from '@/features/admin/components/reports-panel';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.admin');
  return { title: t('reports.metaTitle') };
}

export default function Page() {
  return <ReportsPanel />;
}
