'use client';

import { useMe } from './hooks';

/**
 * The community the member is using (their active membership) and helpers
 * to check permissions. Members-only pages can rely on it being set.
 */
export function useCurrentCommunity() {
  const me = useMe();
  const membership =
    me.data?.memberships.find((m) => m.status === 'ACTIVE') ?? null;
  const permissions = new Set([
    ...(membership?.permissions ?? []),
    ...(me.data?.permissions ?? []),
  ]);
  return {
    me: me.data,
    isPending: me.isPending,
    community: membership?.community ?? null,
    communityId: membership?.community.id ?? '',
    role: membership?.role ?? null,
    can: (permission: string) => permissions.has(permission),
  };
}
