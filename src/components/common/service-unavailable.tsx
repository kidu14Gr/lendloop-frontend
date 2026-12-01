import { CloudOff } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

/** Shown when the API can't be reached or refuses the request. */
export async function ServiceUnavailable({ status }: { status?: number }) {
  const t = await getTranslations();
  const message = status === 403 ? t('errors.FORBIDDEN') : t('errors.network');
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <CloudOff className="size-6" />
      </div>
      <p className="text-lg font-medium">{message}</p>
      <Button asChild variant="outline">
        <Link href="/rentals">{t('common.retry')}</Link>
      </Button>
    </div>
  );
}
