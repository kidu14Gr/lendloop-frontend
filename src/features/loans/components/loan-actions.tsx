'use client';

import {
  AlertTriangle,
  Check,
  PackageCheck,
  PackageOpen,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { useLoanAction } from '../hooks';
import type { LoanAction, LoanDetail } from '../types';

const ICONS = {
  approve: Check,
  pickup: PackageOpen,
  return: PackageCheck,
  reject: X,
  cancel: X,
  dispute: AlertTriangle,
};
/** Actions that ask for a reason/note first. */
const NEEDS_TEXT: LoanAction[] = ['reject', 'cancel', 'dispute'];

/** The buttons the API says this person may press now. */
export function LoanActions({ loan }: { loan: LoanDetail }) {
  const t = useTranslations('loanActions');
  const errorMessage = useErrorMessage();
  const act = useLoanAction(loan.id);
  const [dialog, setDialog] = useState<LoanAction | null>(null);
  const [text, setText] = useState('');

  if (!loan.allowedActions.length) return null;
  const primary = loan.allowedActions.filter((a) => !NEEDS_TEXT.includes(a));
  const secondary = loan.allowedActions.filter((a) => NEEDS_TEXT.includes(a));

  const run = (action: LoanAction, note?: string) =>
    act.mutate(
      { action, text: note },
      {
        onSuccess: () => {
          toast.success(t(`done.${action}`));
          setDialog(null);
          setText('');
        },
        onError: (e) => toast.error(errorMessage(e)),
      },
    );

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      {primary.map((action) => {
        const Icon = ICONS[action];
        return (
          <Button
            key={action}
            size="lg"
            className="sm:flex-1"
            disabled={act.isPending}
            onClick={() => run(action)}
          >
            {act.isPending && act.variables?.action === action ? (
              <Spinner />
            ) : (
              <Icon />
            )}
            {t(action)}
          </Button>
        );
      })}
      {secondary.map((action) => {
        const Icon = ICONS[action];
        return (
          <Button
            key={action}
            size="lg"
            variant="outline"
            className={
              action === 'dispute' ? 'text-destructive sm:flex-1' : 'sm:flex-1'
            }
            onClick={() => setDialog(action)}
          >
            <Icon />
            {t(action)}
          </Button>
        );
      })}
      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
      >
        {dialog && (
          <DialogContent
            title={t(`${dialog}Title`)}
            description={t(`${dialog}Body`)}
          >
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                run(dialog, text.trim() || undefined);
              }}
            >
              <Field
                id="reason"
                label={t('reason')}
                optional={dialog !== 'dispute'}
                optionalLabel={t('optional')}
              >
                <Textarea
                  id="reason"
                  rows={3}
                  maxLength={500}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </Field>
              <Button
                type="submit"
                className="w-full"
                variant={dialog === 'dispute' ? 'destructive' : 'default'}
                disabled={
                  act.isPending ||
                  (dialog === 'dispute' && text.trim().length < 5)
                }
              >
                {act.isPending && <Spinner />}
                {t(`${dialog}Confirm`)}
              </Button>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
