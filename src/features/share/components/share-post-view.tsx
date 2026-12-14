'use client';

import {
  ArrowLeft,
  CalendarClock,
  Check,
  HandHeart,
  MessageCircle,
  PackageCheck,
  PackageOpen,
  Send,
  X,
} from 'lucide-react';
import { useFormatter, useNow, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Reveal } from '@/components/motion/reveal';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Link } from '@/i18n/navigation';
import { ReportButton } from '@/features/reports/report-button';
import { useErrorMessage } from '@/lib/api/use-error-message';
import {
  useRespond,
  useResponseAction,
  useSharePost,
  useUpdateSharePost,
} from '../hooks';
import type { ShareResponse } from '../types';

function ResponseRow({
  response,
  postId,
  isAuthor,
}: {
  response: ShareResponse;
  postId: string;
  isAuthor: boolean;
}) {
  const t = useTranslations('share.responses');
  const errorMessage = useErrorMessage();
  const act = useResponseAction(postId);
  const run = (
    action: 'accept' | 'decline' | 'withdraw' | 'lent' | 'returned',
    closePost?: boolean,
  ) =>
    act.mutate(
      { responseId: response.id, action, closePost },
      { onError: (e) => toast.error(errorMessage(e)) },
    );
  const active =
    response.status === 'PENDING' || response.status === 'ACCEPTED';

  return (
    <li className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar
            name={response.responder.displayName}
            src={response.responder.avatarUrl}
          />
          <div className="min-w-0">
            <p className="truncate font-semibold">
              {response.responder.displayName}
            </p>
            <Badge
              variant={
                response.status === 'ACCEPTED'
                  ? 'accent'
                  : response.status === 'PENDING'
                    ? 'default'
                    : 'outline'
              }
            >
              {t(`status.${response.status}`)}
            </Badge>
          </div>
        </div>
        {response.conversationId && (
          <Button asChild variant="ghost" size="icon" aria-label={t('chat')}>
            <Link href={`/messages/${response.conversationId}`}>
              <MessageCircle />
            </Link>
          </Button>
        )}
      </div>
      {response.message && (
        <p className="text-sm text-muted-foreground">“{response.message}”</p>
      )}
      {(response.lentAt || response.returnedAt) && (
        <p className="text-sm">
          {response.returnedAt
            ? `✓ ${t('returnedDone')}`
            : `→ ${t('lentDone')}`}
        </p>
      )}
      {active && (
        <div className="flex flex-wrap gap-2">
          {isAuthor && response.status === 'PENDING' && (
            <>
              <Button
                size="sm"
                disabled={act.isPending}
                onClick={() => run('accept', true)}
              >
                <Check />
                {t('accept')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={act.isPending}
                onClick={() => run('decline')}
              >
                <X />
                {t('decline')}
              </Button>
            </>
          )}
          {response.status === 'ACCEPTED' && !response.lentAt && (
            <Button
              size="sm"
              variant="accent"
              disabled={act.isPending}
              onClick={() => run('lent')}
            >
              <PackageOpen />
              {t('markLent')}
            </Button>
          )}
          {response.status === 'ACCEPTED' &&
            response.lentAt &&
            !response.returnedAt && (
              <Button
                size="sm"
                variant="accent"
                disabled={act.isPending}
                onClick={() => run('returned')}
              >
                <PackageCheck />
                {t('markReturned')}
              </Button>
            )}
          {!isAuthor && !response.lentAt && (
            <Button
              size="sm"
              variant="ghost"
              disabled={act.isPending}
              onClick={() => run('withdraw')}
            >
              {t('withdraw')}
            </Button>
          )}
          {act.isPending && <Spinner className="self-center" />}
        </div>
      )}
    </li>
  );
}

export function SharePostView({ postId }: { postId: string }) {
  const t = useTranslations('share');
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const errorMessage = useErrorMessage();
  const post = useSharePost(postId);
  const respond = useRespond(postId);
  const update = useUpdateSharePost(postId);
  const [message, setMessage] = useState('');

  if (post.isPending)
    return <Skeleton className="mx-auto h-80 max-w-3xl rounded-3xl" />;
  if (post.isError)
    return <ErrorState error={post.error} onRetry={() => post.refetch()} />;
  const data = post.data;
  const need = data.type === 'NEED';
  const open = data.status === 'OPEN';
  const myResponse = !data.isMine ? data.responses[0] : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/share"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t('back')}
      </Link>
      <Reveal className="space-y-4 rounded-3xl border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={need ? 'default' : 'accent'}>
            {t(need ? 'need' : 'offer')}
          </Badge>
          {data.category && (
            <Badge variant="secondary">{data.category.name}</Badge>
          )}
          {!open && (
            <Badge variant="outline">{t(`status.${data.status}`)}</Badge>
          )}
          {!data.isMine && (
            <ReportButton
              targetType="SHARE_POST"
              targetId={data.id}
              className="ml-auto"
            />
          )}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          {data.title}
        </h1>
        {data.body && (
          <p className="leading-relaxed whitespace-pre-line text-muted-foreground">
            {data.body}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Avatar
              name={data.author.displayName}
              src={data.author.avatarUrl}
              className="size-7 text-[10px]"
            />
            {data.author.displayName}
          </span>
          {data.neededBy && (
            <span className="flex items-center gap-1.5">
              <CalendarClock className="size-4" />
              {t('neededBy', {
                date: format.dateTime(new Date(data.neededBy), {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }),
              })}
            </span>
          )}
          {open && (
            <span>
              {t('expires', {
                when: format.relativeTime(new Date(data.expiresAt), now),
              })}
            </span>
          )}
        </div>
        {data.isMine && (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            {open ? (
              <>
                <Button
                  size="sm"
                  variant="accent"
                  disabled={update.isPending}
                  onClick={() => update.mutate({ status: 'FULFILLED' })}
                >
                  <Check />
                  {t('markFulfilled')}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={update.isPending}
                  onClick={() => update.mutate({ status: 'CLOSED' })}
                >
                  {t('close')}
                </Button>
              </>
            ) : (
              (data.status === 'EXPIRED' || data.status === 'OPEN') && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={update.isPending}
                  onClick={() => update.mutate({ extendHours: 72 })}
                >
                  {t('extend')}
                </Button>
              )
            )}
          </div>
        )}
      </Reveal>

      {!data.isMine &&
        open &&
        (!myResponse || myResponse.status === 'WITHDRAWN') && (
          <form
            className="space-y-3 rounded-3xl border bg-card p-5 sm:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              respond.mutate(message.trim() || undefined, {
                onSuccess: () => {
                  toast.success(t('responded'));
                  setMessage('');
                },
                onError: (err) => toast.error(errorMessage(err)),
              });
            }}
          >
            <h2 className="flex items-center gap-2 font-semibold">
              <HandHeart className="size-4 text-accent" />
              {t(need ? 'canHelp' : 'wantIt')}
            </h2>
            <Textarea
              rows={3}
              maxLength={1000}
              placeholder={t('respondPlaceholder')}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button
              type="submit"
              variant="accent"
              disabled={respond.isPending}
              className="w-full sm:w-auto"
            >
              {respond.isPending ? <Spinner /> : <Send />}
              {t('respond')}
            </Button>
          </form>
        )}

      {data.responses.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">
            {data.isMine
              ? t('responsesTitle', { count: data.responses.length })
              : t('yourResponse')}
          </h2>
          <ul className="space-y-3">
            {data.responses.map((r) => (
              <ResponseRow
                key={r.id}
                response={r}
                postId={data.id}
                isAuthor={data.isMine}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
