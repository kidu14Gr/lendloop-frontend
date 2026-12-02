import { MessagesSquare } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

/** Desktop placeholder when no conversation is open (phones show the inbox). */
export default async function MessagesPage() {
  const t = await getTranslations('chat');
  return (
    <div className="grid flex-1 place-items-center p-8 text-center text-muted-foreground">
      <div className="space-y-3">
        <MessagesSquare className="mx-auto size-10 opacity-50" />
        <p>{t('pick')}</p>
      </div>
    </div>
  );
}
