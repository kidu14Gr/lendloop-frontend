import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { MembersPanel } from '@/features/admin/components/members-panel';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console.admin');
  return { title: t('members.metaTitle') };
}

export default function Page() {
  return (
    <Suspense>
      <MembersPanel />
    </Suspense>
  );
}
