import type { Person, Pricing } from '../listings/types';

export type LoanStatus =
  | 'REQUESTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'PICKED_UP'
  | 'OVERDUE'
  | 'RETURNED'
  | 'DISPUTED';
export type LoanAction =
  'approve' | 'reject' | 'cancel' | 'pickup' | 'return' | 'dispute';

export interface LoanSummary {
  id: string;
  communityId: string;
  status: LoanStatus;
  myRole: 'borrower' | 'lender' | 'moderator';
  allowedActions: LoanAction[];
  quantity: number;
  startsAt: string;
  endsAt: string;
  listing: { id: string; title: string; coverPhotoUrl: string | null };
  borrower: Person;
  lender: Person;
  pricing: Pricing;
  totalMinor: number | null;
  depositMinor: number | null;
  currency: string | null;
  paymentStatus: 'NOT_REQUIRED' | 'PENDING' | 'PAID' | 'WAIVED' | 'REFUNDED';
  amountPaidMinor: number;
  createdAt: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface LoanDetail extends LoanSummary {
  borrowerMessage: string | null;
  rejectionReason: string | null;
  decidedAt: string | null;
  pickedUpAt: string | null;
  returnedAt: string | null;
  cancelledAt: string | null;
  /** Borrower asked to keep it longer; the lender approves or declines. */
  extensionRequest: { endsAt: string; note: string | null } | null;
  counterpartPhone: string | null;
  events: {
    id: string;
    fromStatus: LoanStatus | null;
    toStatus: LoanStatus;
    actor: { id: string; displayName: string } | null;
    note: string | null;
    /** null = status change. */
    kind:
      | 'extension_requested'
      | 'extension_approved'
      | 'extension_declined'
      | null;
    extendedTo: string | null;
    createdAt: string;
  }[];
  reviews: { mine: Review | null; theirs: Review | null };
}

export interface Payment {
  id: string;
  amountMinor: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'REFUNDED' | 'WAIVED' | 'NOT_REQUIRED';
  paidAt: string | null;
  note: string | null;
  createdAt: string;
}
