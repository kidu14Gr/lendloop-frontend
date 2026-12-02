import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { DisputesPanel } from '@/features/admin/components/disputes-panel';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.admin');
  return { title: t('disputes.metaTitle') };
}

export default function Page() {
  return <DisputesPanel />;
}
