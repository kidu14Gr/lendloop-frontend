'use client';

import { AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useErrorMessage } from '@/lib/api/use-error-message';

export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const t = useTranslations('common');
  const message = useErrorMessage();
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card px-6 py-12 text-center">
      <AlertTriangle className="size-8 text-destructive" />
      <p className="text-muted-foreground">{message(error)}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          {t('retry')}
        </Button>
      )}
    </div>
  );
}
