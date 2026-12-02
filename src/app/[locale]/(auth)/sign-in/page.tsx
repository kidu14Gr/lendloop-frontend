import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { SignInForm } from '@/features/auth/components/sign-in-form';
import { RedirectIfSignedIn } from '@/features/auth/components/redirect-if-signed-in';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth');
  return { title: t('signIn.metaTitle'), robots: { index: false } };
}

export default function Page() {
  return (
    <Suspense>
      <RedirectIfSignedIn />
      <SignInForm />
    </Suspense>
  );
}
