import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { VerifyForm } from '@/features/auth/components/verify-form';
import { RedirectIfSignedIn } from '@/features/auth/components/redirect-if-signed-in';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth');
  return { title: t('verify.metaTitle'), robots: { index: false } };
}

export default function Page() {
  return (
    <Suspense>
      <RedirectIfSignedIn />
      <VerifyForm />
    </Suspense>
  );
}
