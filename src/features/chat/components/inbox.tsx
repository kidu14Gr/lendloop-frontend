'use client';

import { HandHeart, MessagesSquare, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTimeAgo } from '@/lib/use-time-ago';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useConversations } from '../hooks';
import { MessageStatus, messageStatus } from './message-status';

export function Inbox() {
  const t = useTranslations('chat');
  const timeAgo = useTimeAgo();
  const pathname = usePathname();
  const conversations = useConversations();
  const items = conversations.data?.pages.flatMap((p) => p.items) ?? [];

  if (conversations.isPending) {
    return (
      <div className="space-y-2 p-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }
  if (conversations.isError)
    return (
      <ErrorState
        error={conversations.error}
        onRetry={() => conversations.refetch()}
      />
    );
  if (!items.length)
    return (
      <EmptyState
        icon={MessagesSquare}
        title={t('empty')}
        body={t('emptyBody')}
        className="m-2 border-0"
      />
    );

  return (
    <ul className="space-y-1 p-2">
      {items.map((c) => {
        const active = pathname === `/messages/${c.id}`;
        const ContextIcon = c.context?.type === 'loan' ? Wrench : HandHeart;
        const preview = c.lastMessage
          ? c.lastMessage.deleted
            ? t('deletedMessage')
            : c.lastMessage.body
          : t('noMessages');
        return (
          <li key={c.id}>
            <Link
              href={`/messages/${c.id}`}
              className={cn(
                'flex items-center gap-3 rounded-xl p-3 transition-colors',
                active ? 'bg-primary/10' : 'hover:bg-muted',
              )}
            >
              <div className="relative">
                <Avatar
                  name={c.otherParticipant?.displayName ?? '?'}
                  src={c.otherParticipant?.avatarUrl}
                  className="size-11"
                />
                <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full border-2 border-background bg-card text-muted-foreground">
                  <ContextIcon className="size-3" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p
                    className={cn(
                      'truncate',
                      c.unreadCount ? 'font-bold' : 'font-medium',
                    )}
                  >
                    {c.otherParticipant?.displayName}
                  </p>
                  {c.lastMessageAt && (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {timeAgo(c.lastMessageAt)}
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {c.context?.type === 'loan'
                    ? c.context.listingTitle
                    : c.context?.postTitle}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      'flex min-w-0 items-center gap-1 text-sm',
                      c.unreadCount
                        ? 'text-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    {c.lastMessage &&
                      !c.lastMessage.deleted &&
                      c.otherParticipant &&
                      c.lastMessage.senderId !== c.otherParticipant.id && (
                        <MessageStatus
                          status={messageStatus(
                            c.lastMessage.createdAt,
                            c.otherLastDeliveredAt,
                            c.otherLastReadAt,
                          )}
                        />
                      )}
                    <span className="truncate">{preview}</span>
                  </p>
                  {c.unreadCount > 0 && (
                    <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                      {c.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
