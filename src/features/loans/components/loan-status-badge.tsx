'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { LoanStatus } from '../types';

const VARIANT: Record<
  LoanStatus,
  'default' | 'accent' | 'secondary' | 'destructive' | 'outline'
> = {
  REQUESTED: 'default',
  APPROVED: 'accent',
  PICKED_UP: 'accent',
  RETURNED: 'secondary',
  OVERDUE: 'destructive',
  DISPUTED: 'destructive',
  REJECTED: 'outline',
  CANCELLED: 'outline',
};

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  const t = useTranslations('loanStatus');
  return <Badge variant={VARIANT[status]}>{t(status)}</Badge>;
}
