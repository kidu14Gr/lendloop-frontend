'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Inbox } from './inbox';

/**
 * Desktop: inbox beside the open conversation. Phones: one at a time
 * (inbox on /messages, conversation on /messages/:id).
 */
export function MessagesShell({
  children,
  mode,
}: {
  children: React.ReactNode;
  /** Overrides the URL-based choice (preview harness). */
  mode?: 'inbox' | 'conversation';
}) {
  const t = useTranslations('chat');
  const pathname = usePathname();
  const inConversation = mode
    ? mode === 'conversation'
    : pathname !== '/messages';
  return (
    <div className="grid h-[calc(100dvh-11.5rem)] overflow-hidden rounded-3xl border bg-card md:h-[calc(100dvh-8rem)] md:grid-cols-[20rem_1fr]">
      <aside
        className={cn(
          'min-h-0 flex-col border-r md:flex',
          inConversation ? 'hidden' : 'flex',
        )}
      >
        <h1 className="border-b px-5 py-4 text-xl font-bold">{t('title')}</h1>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Inbox />
        </div>
      </aside>
      <section
        className={cn(
          'min-h-0 min-w-0',
          inConversation ? 'flex flex-col' : 'hidden md:flex md:flex-col',
        )}
      >
        {children}
      </section>
    </div>
  );
}
