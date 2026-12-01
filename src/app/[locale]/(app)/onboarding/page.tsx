import { getLocale } from 'next-intl/server';
import { OnboardingFlow } from '@/features/communities/components/onboarding-flow';
import type { Me } from '@/features/communities/types';
import { redirect } from '@/i18n/navigation';
import { getServerApi } from '@/lib/api/server-api';

export default async function OnboardingPage() {
  // Members don't need onboarding.
  try {
    const api = await getServerApi();
    const result = await api.GET('/api/v1/me');
    const me = result.data as unknown as Me | undefined;
    if (me?.memberships.some((m) => m.status === 'ACTIVE')) {
      redirect({ href: '/rentals', locale: await getLocale() });
    }
  } catch (error) {
    // redirect() throws on purpose; anything else shows the flow (it handles errors itself).
    if (error && typeof error === 'object' && 'digest' in error) throw error;
  }
  return <OnboardingFlow />;
}
