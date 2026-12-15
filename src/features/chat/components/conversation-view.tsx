'use client';

import { ArrowLeft, SendHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useCurrentCommunity } from '@/features/communities/use-current-community';
import { Link } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { cn } from '@/lib/utils';
import {
  useConversation,
  useMarkConversationRead,
  useMessages,
  useSendMessage,
} from '../hooks';
import { MessageStatus, messageStatus } from './message-status';

export function ConversationView({
  conversationId,
}: {
  conversationId: string;
}) {
  const t = useTranslations('chat');
  const format = useFormatter();
  const errorMessage = useErrorMessage();
  const { me } = useCurrentCommunity();
  const conversation = useConversation(conversationId);
  const messages = useMessages(conversationId);
  const send = useSendMessage(conversationId);
  const markRead = useMarkConversationRead(conversationId);
  const [draft, setDraft] = useState('');
  const bottom = useRef<HTMLDivElement>(null);

  // API pages are newest-first; show oldest at the top.
  const ordered = useMemo(
    () =>
      (messages.data?.pages.flatMap((p) => p.items) ?? []).slice().reverse(),
    [messages.data],
  );
  const newestId = ordered.at(-1)?.id;

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    if (newestId) markRead.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a new message arrives
  }, [newestId]);

  function submit(event?: React.FormEvent) {
    event?.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    send.mutate(body, {
      onError: (e) => {
        setDraft(body);
        toast.error(errorMessage(e));
      },
    });
  }

  if (conversation.isError)
    return (
      <ErrorState
        error={conversation.error}
        onRetry={() => conversation.refetch()}
      />
    );
  const other = conversation.data?.otherParticipant;
  const context = conversation.data?.context;
  const otherReadAt = conversation.data?.otherLastReadAt;
  const otherDeliveredAt = conversation.data?.otherLastDeliveredAt;

  return (
    <>
      <header className="flex items-center gap-3 border-b px-3 py-3 sm:px-5">
        <Link
          href="/messages"
          className="grid size-9 place-items-center rounded-full hover:bg-muted md:hidden"
          aria-label={t('back')}
        >
          <ArrowLeft className="size-5" />
        </Link>
        {other ? (
          <Avatar name={other.displayName} src={other.avatarUrl} />
        ) : (
          <Skeleton className="size-9 rounded-full" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{other?.displayName}</p>
          {context && (
            <Link
              href={
                context.type === 'loan'
                  ? `/loans/${context.loanId}`
                  : `/share/${context.postId}`
              }
              className="block truncate text-xs text-muted-foreground hover:text-primary"
            >
              {context.type === 'loan'
                ? context.listingTitle
                : context.postTitle}
            </Link>
          )}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
        {messages.hasNextPage && (
          <div className="mb-4 flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              disabled={messages.isFetchingNextPage}
              onClick={() => void messages.fetchNextPage()}
            >
              {messages.isFetchingNextPage && <Spinner />}
              {t('older')}
            </Button>
          </div>
        )}
        {messages.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-2/3 rounded-2xl" />
            <Skeleton className="ml-auto h-10 w-1/2 rounded-2xl" />
          </div>
        ) : ordered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {t('startConversation')}
          </p>
        ) : (
          <ul className="space-y-1.5">
            <AnimatePresence initial={false}>
              {ordered.map((message, i) => {
                const mine = message.senderId === me?.id;
                const date = new Date(message.createdAt);
                const prev = ordered[i - 1];
                const newDay =
                  !prev ||
                  new Date(prev.createdAt).toDateString() !==
                    date.toDateString();
                return (
                  <motion.li
                    key={message.id}
                    layout="position"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {newDay && (
                      <p className="my-3 text-center text-xs text-muted-foreground">
                        {format.dateTime(date, { dateStyle: 'medium' })}
                      </p>
                    )}
                    <div
                      className={cn(
                        'flex',
                        mine ? 'justify-end' : 'justify-start',
                      )}
                    >
                      <div
                        className={cn(
                          'max-w-[82%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap sm:max-w-[70%]',
                          mine
                            ? 'rounded-br-md bg-primary text-primary-foreground'
                            : 'rounded-bl-md bg-muted',
                          message.deleted && 'italic opacity-70',
                        )}
                      >
                        {message.deleted ? t('deletedMessage') : message.body}
                        <span
                          className={cn(
                            'mt-0.5 flex items-center justify-end gap-1 text-[10px]',
                            !mine && 'text-muted-foreground',
                          )}
                        >
                          <span className={cn(mine && 'opacity-75')}>
                            {format.dateTime(date, { timeStyle: 'short' })}
                          </span>
                          {mine && !message.deleted && (
                            <MessageStatus
                              onBubble
                              status={messageStatus(
                                message.createdAt,
                                otherDeliveredAt,
                                otherReadAt,
                              )}
                            />
                          )}
                        </span>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
        <div ref={bottom} />
      </div>

      <form
        onSubmit={submit}
        className="flex items-end gap-2 border-t p-2 sm:p-3"
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          maxLength={4000}
          placeholder={t('placeholder')}
          aria-label={t('placeholder')}
          className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20 md:text-sm"
        />
        <Button
          type="submit"
          size="icon"
          className="size-11"
          disabled={!draft.trim() || send.isPending}
          aria-label={t('send')}
        >
          {send.isPending ? <Spinner /> : <SendHorizontal className="size-5" />}
        </Button>
      </form>
    </>
  );
}
