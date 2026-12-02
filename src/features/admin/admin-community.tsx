'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import { useCommunities } from '../communities/hooks';
import type { Me } from '../communities/types';

const STORAGE_KEY = 'lendloop-admin-community';

export interface AdminCommunityOption {
  id: string;
  name: string;
  /** Effective permissions in that community. */
  permissions: Set<string>;
}

interface AdminCommunityValue {
  me: Me;
  options: AdminCommunityOption[];
  community: AdminCommunityOption | null;
  communityId: string;
  select: (id: string) => void;
  can: (permission: string) => boolean;
}

const Context = createContext<AdminCommunityValue | null>(null);

/** Moderator-level access: what opens the community console at all. */
export const CONSOLE_PERMISSION = 'members.read';

const ALL_COMMUNITY_PERMISSIONS = new Set([
  'community.read',
  'listings.create',
  'loans.request',
  'share_posts.create',
  'chat.use',
  'reports.create',
  'members.read',
  'listings.moderate',
  'share_posts.moderate',
  'reports.manage',
  'loans.resolve_disputes',
  'members.approve',
  'members.manage',
  'invites.manage',
  'categories.manage',
  'community.settings.manage',
  'community.insights.read',
]);

/** Communities the user can moderate (all of them for super admins). */
export function adminOptions(
  me: Me,
  all: { id: string; name: string }[] = [],
): AdminCommunityOption[] {
  const options = new Map<string, AdminCommunityOption>();
  for (const m of me.memberships) {
    if (m.status === 'ACTIVE' && m.permissions.includes(CONSOLE_PERMISSION))
      options.set(m.community.id, {
        id: m.community.id,
        name: m.community.name,
        permissions: new Set(m.permissions),
      });
  }
  if (me.platformRole === 'SUPER_ADMIN') {
    // Super admins hold every community permission everywhere (backend rule).
    for (const c of all) {
      if (!options.has(c.id))
        options.set(c.id, {
          id: c.id,
          name: c.name,
          permissions: ALL_COMMUNITY_PERMISSIONS,
        });
    }
  }
  return [...options.values()];
}

export function AdminCommunityProvider({
  me,
  children,
}: {
  me: Me;
  children: React.ReactNode;
}) {
  const communities = useCommunities();
  const [stored, setStored] = useState<string | null>(() => {
    try {
      return typeof window === 'undefined'
        ? null
        : window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const value = useMemo<AdminCommunityValue>(() => {
    const options = adminOptions(
      me,
      me.platformRole === 'SUPER_ADMIN' ? communities.data?.items : [],
    );
    const community =
      options.find((o) => o.id === stored) ?? options[0] ?? null;
    return {
      me,
      options,
      community,
      communityId: community?.id ?? '',
      select: (id) => {
        setStored(id);
        try {
          window.localStorage.setItem(STORAGE_KEY, id);
        } catch {
          // Private mode: the choice just isn't remembered.
        }
      },
      can: (permission) => community?.permissions.has(permission) ?? false,
    };
  }, [me, communities.data, stored]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAdminCommunity() {
  const value = useContext(Context);
  if (!value)
    throw new Error(
      'useAdminCommunity must be used inside AdminCommunityProvider',
    );
  return value;
}
