'use client';

import { Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { cn } from '@/lib/utils';
import { useReview } from '../hooks';
import type { LoanDetail } from '../types';

function Stars({
  value,
  onChange,
  size = 'size-7',
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: string;
}) {
  return (
    <div className="flex gap-1" role={onChange ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          role={onChange ? 'radio' : undefined}
          aria-checked={onChange ? value === n : undefined}
          aria-label={`${n}`}
          onClick={() => onChange?.(n)}
          className={cn('transition-transform', onChange && 'hover:scale-110')}
        >
          <Star
            className={cn(
              size,
              n <= value
                ? 'fill-primary text-primary'
                : 'text-muted-foreground/40',
            )}
          />
        </button>
      ))}
    </div>
  );
}

/** After the return: rate the other person, and see their rating of you. */
export function ReviewPanel({ loan }: { loan: LoanDetail }) {
  const t = useTranslations('reviews');
  const errorMessage = useErrorMessage();
  const review = useReview(loan.id);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  if (loan.status !== 'RETURNED' || loan.myRole === 'moderator') return null;
  const other = loan.myRole === 'lender' ? loan.borrower : loan.lender;

  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5 sm:p-6">
      {loan.reviews.mine ? (
        <div className="space-y-2">
          <h2 className="font-semibold">{t('yours')}</h2>
          <Stars value={loan.reviews.mine.rating} size="size-5" />
          {loan.reviews.mine.comment && (
            <p className="text-muted-foreground">{loan.reviews.mine.comment}</p>
          )}
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            review.mutate(
              { rating, comment: comment.trim() || undefined },
              {
                onSuccess: () => toast.success(t('thanks')),
                onError: (err) => toast.error(errorMessage(err)),
              },
            );
          }}
        >
          <h2 className="font-semibold">
            {t('title', { name: other.displayName })}
          </h2>
          <Stars value={rating} onChange={setRating} />
          <Textarea
            rows={3}
            maxLength={1000}
            placeholder={t('placeholder')}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <Button type="submit" disabled={!rating || review.isPending}>
            {review.isPending && <Spinner />}
            {t('submit')}
          </Button>
        </form>
      )}
      {loan.reviews.theirs && (
        <div className="space-y-2 border-t pt-4">
          <h3 className="text-sm font-semibold text-muted-foreground">
            {t('theirs', { name: other.displayName })}
          </h3>
          <Stars value={loan.reviews.theirs.rating} size="size-5" />
          {loan.reviews.theirs.comment && (
            <p className="text-muted-foreground">
              {loan.reviews.theirs.comment}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
