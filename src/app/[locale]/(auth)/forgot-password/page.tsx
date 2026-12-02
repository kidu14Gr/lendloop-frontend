import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';
import { RedirectIfSignedIn } from '@/features/auth/components/redirect-if-signed-in';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth');
  return { title: t('forgot.metaTitle'), robots: { index: false } };
}

export default function Page() {
  return (
    <Suspense>
      <RedirectIfSignedIn />
      <ForgotPasswordForm />
    </Suspense>
  );
}
