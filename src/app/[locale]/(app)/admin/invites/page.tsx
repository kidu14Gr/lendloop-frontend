import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { InvitesPanel } from '@/features/admin/components/invites-panel';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.admin');
  return { title: t('invites.metaTitle') };
}

export default function Page() {
  return <InvitesPanel />;
}
