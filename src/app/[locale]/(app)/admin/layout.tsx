import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SiteHeader } from '@/components/layout/site-header';
import { AdminConsole } from '@/features/admin/components/admin-console';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('console');
  return {
    title: { template: `%s · ${t('adminTitle')}`, default: t('adminTitle') },
    robots: { index: false },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <AdminConsole>{children}</AdminConsole>
    </>
  );
}
