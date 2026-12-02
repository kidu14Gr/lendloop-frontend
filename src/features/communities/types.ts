/**
 * Response shapes of the API endpoints this feature uses (mirrors the
 * backend's views until the OpenAPI document describes responses).
 */
export type MembershipStatus =
  'PENDING' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED' | 'LEFT';
export type CommunityRole = 'MEMBER' | 'MODERATOR' | 'ADMIN';

export interface Me {
  id: string;
  email: string | null;
  phone: string | null;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  locale: 'en' | 'am';
  platformRole: 'USER' | 'SUPER_ADMIN';
  emailNotifications: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  hasPassword: boolean;
  permissions: string[];
  memberships: {
    community: { id: string; name: string; slug: string };
    role: CommunityRole;
    status: MembershipStatus;
    permissions: string[];
  }[];
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  isActive: boolean;
  settings: { requireInviteCode: boolean; sharePostLifetimeHours: number };
  memberCount?: number;
}

export interface OwnMembership {
  id: string;
  communityId: string;
  role: CommunityRole;
  status: MembershipStatus;
  addressLine: string | null;
  applicantNote: string | null;
  rejectionReason: string | null;
  hasProof: boolean;
  createdAt: string;
  reviewedAt: string | null;
  joinedAt: string | null;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

/** The membership that decides what the app shows (active first). */
export function primaryMembership(me: Me) {
  return (
    me.memberships.find((m) => m.status === 'ACTIVE') ??
    me.memberships.find((m) => m.status === 'PENDING') ??
    me.memberships.find((m) => m.status === 'SUSPENDED') ??
    me.memberships.find((m) => m.status === 'REJECTED') ??
    null
  );
}
