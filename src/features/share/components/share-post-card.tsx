'use client';

import { CalendarClock, MessageCircle } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useTimeAgo } from '@/lib/use-time-ago';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { SharePost } from '../types';

export function SharePostCard({ post }: { post: SharePost }) {
  const t = useTranslations('share');
  const format = useFormatter();
  const timeAgo = useTimeAgo();
  const need = post.type === 'NEED';
  return (
    <Link
      href={`/share/${post.id}`}
      className="group relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5"
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-y-0 left-0 w-1',
          need ? 'bg-primary' : 'bg-accent',
        )}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <Badge variant={need ? 'default' : 'accent'}>
            {t(need ? 'need' : 'offer')}
          </Badge>
          {post.status !== 'OPEN' && (
            <Badge variant="outline">{t(`status.${post.status}`)}</Badge>
          )}
        </span>
        <span className="text-xs text-muted-foreground">
          {timeAgo(post.createdAt)}
        </span>
      </div>
      <h3 className="line-clamp-2 text-lg leading-snug font-semibold">
        {post.title}
      </h3>
      {post.body && (
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {post.body}
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-sm text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5">
          <Avatar
            name={post.author.displayName}
            src={post.author.avatarUrl}
            className="size-6 text-[10px]"
          />
          <span className="truncate">{post.author.displayName}</span>
        </span>
        {post.neededBy && (
          <span className="flex items-center gap-1">
            <CalendarClock className="size-3.5" />
            {format.dateTime(new Date(post.neededBy), { dateStyle: 'medium' })}
          </span>
        )}
        {post.activeResponseCount > 0 && (
          <span className="flex items-center gap-1">
            <MessageCircle className="size-3.5" />
            {post.activeResponseCount}
          </span>
        )}
      </div>
    </Link>
  );
}
