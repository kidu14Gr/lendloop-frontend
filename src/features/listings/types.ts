export type PricingPeriod = 'HOUR' | 'DAY' | 'WEEK';
export type Pricing =
  | { type: 'FREE' }
  | {
      type: 'PAID';
      amountMinor: number;
      currency: string;
      period: PricingPeriod;
    };
export type ItemCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'WORN';
export type ListingStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED';

export interface Person {
  id: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface ListingSummary {
  id: string;
  title: string;
  status: ListingStatus;
  condition: ItemCondition;
  pricing: Pricing;
  depositMinor: number | null;
  currency: string | null;
  quantity: number;
  category: { id: string; name: string };
  owner: Person;
  coverPhotoUrl: string | null;
  createdAt: string;
}

export interface ListingDetail extends ListingSummary {
  communityId: string;
  description: string | null;
  language: 'en' | 'am' | null;
  pickupNotes: string | null;
  catalogItemId: string | null;
  photos: {
    id: string;
    url: string;
    width: number | null;
    height: number | null;
    sortOrder: number;
  }[];
  blockedPeriods: {
    id: string;
    startsAt: string;
    endsAt: string;
    reason: string | null;
  }[];
  updatedAt: string;
}

export interface CategoryNode {
  id: string;
  slug: string;
  scope: 'RENTAL' | 'SHARE' | 'BOTH';
  name: string;
  description: string | null;
  icon: string | null;
  children: CategoryNode[];
}

export interface CatalogItem {
  id: string;
  slug: string;
  categoryId: string;
  name: string;
  description: string | null;
  suggestedPrice: {
    amountMinor: number;
    currency: string;
    period: PricingPeriod;
  } | null;
}

export interface Availability {
  quantity: number;
  blocked: { startsAt: string; endsAt: string }[];
  booked: { startsAt: string; endsAt: string | null; quantity: number }[];
}

export interface ListingFilters {
  q?: string;
  categoryId?: string;
  pricing?: 'FREE' | 'PAID';
  owner?: 'me';
}

const HOUR = 3_600_000;
const PERIOD_MS: Record<PricingPeriod, number> = {
  HOUR,
  DAY: 24 * HOUR,
  WEEK: 168 * HOUR,
};
const GRACE_MS = 15 * 60_000;

/** Same rule as the API: whole periods, 15-minute grace, at least one. */
export function quote(
  pricing: Pricing,
  deposit: number | null,
  quantity: number,
  start: Date,
  end: Date,
) {
  const depositTotal = deposit === null ? null : deposit * quantity;
  if (pricing.type === 'FREE')
    return { units: null, totalMinor: 0, depositMinor: depositTotal };
  const units = Math.max(
    1,
    Math.ceil(
      (end.getTime() - start.getTime() - GRACE_MS) / PERIOD_MS[pricing.period],
    ),
  );
  return {
    units,
    totalMinor: pricing.amountMinor * units * quantity,
    depositMinor: depositTotal,
  };
}
