/**
 * Response shapes of the admin endpoints (community console + platform
 * console). Mirrors the backend views; see lendloop-backend/src/modules/admin,
 * communities, reports, loans and catalog.
 */
import type { CommunityRole, MembershipStatus } from '../communities/types';

export type LoanStatus =
  | 'REQUESTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'PICKED_UP'
  | 'OVERDUE'
  | 'RETURNED'
  | 'DISPUTED';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED';
export type PlatformRole = 'USER' | 'SUPER_ADMIN';
export type ReportStatus = 'OPEN' | 'REVIEWING' | 'RESOLVED' | 'DISMISSED';
export type ReportTargetType =
  'USER' | 'LISTING' | 'SHARE_POST' | 'MESSAGE' | 'LOAN' | 'REVIEW';
export type ReportReason =
  | 'SPAM'
  | 'INAPPROPRIATE'
  | 'FRAUD'
  | 'DAMAGED_ITEM'
  | 'NO_SHOW'
  | 'SAFETY'
  | 'OTHER';
export type CategoryScope = 'RENTAL' | 'SHARE' | 'BOTH';
export type PricingPeriod = 'HOUR' | 'DAY' | 'WEEK';
export type Locale = 'en' | 'am';

export interface Stats {
  users?: number;
  activeUsers30d: number;
  newMembers7d: number;
  members: number;
  pendingApplications: number;
  activeListings: number;
  loans: {
    byStatus: Partial<Record<LoanStatus, number>>;
    last30Days: number;
    perDay: { day: string; count: number }[];
  };
  openSharePosts: number;
  openReports: number;
  topCategories: {
    categoryId: string;
    name: string | null;
    listings: number;
  }[];
}

export interface PersonRef {
  id: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface MembershipAdminView {
  id: string;
  communityId: string;
  role: CommunityRole;
  status: MembershipStatus;
  applicantNote: string | null;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
  joinedAt: string | null;
  user: PersonRef & { email?: string | null; phone?: string | null };
  addressLine?: string;
  inviteCode?: string | null;
  /** Short-lived signed link to the proof of residence (admins only). */
  proofUrl?: string | null;
}

export interface InviteCodeView {
  id: string;
  code: string;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  revokedAt: string | null;
  state: 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'USED_UP';
  createdById: string;
  createdAt: string;
}

export interface ReportView {
  id: string;
  communityId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description: string | null;
  /** Content captured when reported (title/body/displayName… + authorId). */
  snapshot: Record<string, unknown> | null;
  status: ReportStatus;
  reporter: PersonRef;
  resolvedBy: { id: string; displayName: string } | null;
  resolution: string | null;
  resolvedAt: string | null;
  createdAt: string;
  openReportsOnTarget?: number;
}

export interface ModeratedLoan {
  id: string;
  communityId: string;
  status: LoanStatus;
  quantity: number;
  startsAt: string;
  endsAt: string;
  listing: { id: string; title: string; coverPhotoUrl: string | null };
  borrower: PersonRef;
  lender: PersonRef;
  pricing:
    | { type: 'FREE' }
    | {
        type: 'PAID';
        amountMinor: number;
        currency: string;
        period: PricingPeriod;
      };
  totalMinor: number | null;
  depositMinor: number | null;
  currency: string | null;
  paymentStatus: 'NOT_REQUIRED' | 'PENDING' | 'PAID' | 'WAIVED' | 'REFUNDED';
  amountPaidMinor: number;
  createdAt: string;
  /** Who reported the problem and why (latest dispute). */
  dispute: {
    reason: string | null;
    raisedBy: { id: string; displayName: string } | null;
    raisedAt: string;
  } | null;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  communityId: string | null;
  actor: { id: string; displayName: string } | null;
  metadata: Record<string, unknown>;
  requestId: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface CommunitySettings {
  requireInviteCode: boolean;
  sharePostLifetimeHours: number;
}

export interface CommunityView {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  country: string;
  timezone: string;
  currency: string;
  defaultLocale: Locale;
  supportedLocales: Locale[];
  isActive: boolean;
  settings: CommunitySettings;
  memberCount?: number;
  createdAt: string;
}

// ── Platform ──

export interface AdminUserRow {
  id: string;
  displayName: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  platformRole: PlatformRole;
  status: UserStatus;
  deleted: boolean;
  communities: number;
  lastSeenAt: string | null;
  createdAt: string;
}

export interface AdminUserDetail {
  id: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  displayName: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  locale: Locale;
  platformRole: PlatformRole;
  status: UserStatus;
  deletedAt: string | null;
  lastSeenAt: string | null;
  createdAt: string;
  memberships: {
    community: { id: string; name: string; slug: string };
    role: CommunityRole;
    status: MembershipStatus;
    joinedAt: string | null;
  }[];
  stats: {
    loansAsBorrower: number;
    loansAsLender: number;
    activeListings: number;
    reportsAgainst: number;
    averageRating: number | null;
    reviewCount: number;
  };
}

export interface CommunityOverviewRow {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  isActive: boolean;
  createdAt: string;
  stats: {
    members: number;
    pendingApplications: number;
    activeListings: number;
    openLoans: number;
    openReports: number;
  };
}

export type Translations = Partial<
  Record<Locale, { name: string; description?: string }>
> & {
  en: { name: string; description?: string };
};

export interface CategoryAdminView {
  id: string;
  slug: string;
  scope: CategoryScope;
  translations: Translations;
  parentId: string | null;
  communityId: string | null;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogItemAdminView {
  id: string;
  slug: string;
  categoryId: string;
  translations: Translations;
  imageKey: string | null;
  suggestedPrice: {
    amountMinor: number;
    currency: string;
    period: PricingPeriod;
  } | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsValues {
  maintenance: {
    enabled: boolean;
    message: { en: string; am?: string } | null;
  };
  supportContact: { email: string | null; phone: string | null };
  minAppVersion: { ios: string | null; android: string | null };
}
export type SettingKey = keyof SettingsValues;

export interface SettingEntry<K extends SettingKey = SettingKey> {
  key: K;
  public: boolean;
  value: SettingsValues[K];
  updatedAt: string | null;
  updatedBy: { id: string; displayName: string } | null;
}
