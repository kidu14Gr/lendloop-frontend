'use client';

import { useMutation } from '@tanstack/react-query';
import { Flag } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useCurrentCommunity } from '@/features/communities/use-current-community';
import { unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { cn } from '@/lib/utils';

type TargetType =
  'USER' | 'LISTING' | 'SHARE_POST' | 'MESSAGE' | 'LOAN' | 'REVIEW';
const REASONS = [
  'SPAM',
  'INAPPROPRIATE',
  'FRAUD',
  'DAMAGED_ITEM',
  'NO_SHOW',
  'SAFETY',
  'OTHER',
] as const;
type Reason = (typeof REASONS)[number];

function useCreateReport() {
  const api = useApi();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (body: {
      targetType: TargetType;
      targetId: string;
      reason: Reason;
      description?: string;
    }) =>
      unwrap(
        await api.POST('/api/v1/communities/{communityId}/reports', {
          params: { path: { communityId } },
          body,
        }),
      ),
  });
}

/** "Report" link that sends something to the community moderators. */
export function ReportButton({
  targetType,
  targetId,
  className,
}: {
  targetType: TargetType;
  targetId: string;
  className?: string;
}) {
  const t = useTranslations('report');
  const tr = useTranslations('console.admin.reports.reasons');
  const errorMessage = useErrorMessage();
  const create = useCreateReport();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Reason>('INAPPROPRIATE');
  const [description, setDescription] = useState('');

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={cn('text-muted-foreground', className)}
        onClick={() => setOpen(true)}
      >
        <Flag />
        {t('button')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={t('title')} description={t('body')}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              create.mutate(
                {
                  targetType,
                  targetId,
                  reason,
                  description: description.trim() || undefined,
                },
                {
                  onSuccess: () => {
                    toast.success(t('sent'));
                    setOpen(false);
                    setDescription('');
                  },
                  onError: (error) => toast.error(errorMessage(error)),
                },
              );
            }}
          >
            <Field id="report-reason" label={t('reason')}>
              <Select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as Reason)}
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {tr(r)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              id="report-details"
              label={t('details')}
              optional
              optionalLabel={t('optional')}
            >
              <Textarea
                id="report-details"
                rows={3}
                maxLength={2000}
                placeholder={t('detailsPlaceholder')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <Button
              type="submit"
              variant="destructive"
              className="w-full"
              disabled={create.isPending}
            >
              {create.isPending && <Spinner />}
              {t('send')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
