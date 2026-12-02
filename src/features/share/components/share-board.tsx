'use client';

import { HandHeart, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Stagger, StaggerItem } from '@/components/motion/reveal';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useDebounced } from '@/hooks/use-debounced';
import { useInViewCallback } from '@/hooks/use-in-view-callback';
import { useSharePosts } from '../hooks';
import { CreatePostDialog } from './create-post-dialog';
import { SharePostCard } from './share-post-card';

type View = 'all' | 'NEED' | 'OFFER' | 'mine';

export function ShareBoard() {
  const t = useTranslations('share');
  const [view, setView] = useState<View>('all');
  const [search, setSearch] = useState('');
  const q = useDebounced(search.trim());
  const filters = {
    ...(view === 'NEED' || view === 'OFFER' ? { type: view } : {}),
    ...(view === 'mine' ? { author: 'me' as const } : {}),
    ...(q ? { q } : {}),
  };
  const posts = useSharePosts(filters);
  const items = posts.data?.pages.flatMap((p) => p.items) ?? [];
  const loadMore = useCallback(() => {
    if (posts.hasNextPage && !posts.isFetchingNextPage)
      void posts.fetchNextPage();
  }, [posts]);
  const sentinel = useInViewCallback<HTMLDivElement>(
    loadMore,
    Boolean(posts.hasNextPage),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>
        <CreatePostDialog />
      </div>
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="h-12 rounded-full pl-10"
          />
        </div>
        <Segmented
          label={t('title')}
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: t('views.all') },
            { value: 'NEED', label: t('views.need') },
            { value: 'OFFER', label: t('views.offer') },
            { value: 'mine', label: t('views.mine') },
          ]}
        />
      </div>
      {posts.isError ? (
        <ErrorState error={posts.error} onRetry={() => posts.refetch()} />
      ) : posts.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={HandHeart}
          title={t('empty')}
          body={t('emptyBody')}
          action={<CreatePostDialog />}
        />
      ) : (
        <Stagger
          key={JSON.stringify(filters)}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          step={0.04}
        >
          {items.map((post) => (
            <StaggerItem key={post.id} className="h-full">
              <SharePostCard post={post} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
      <div ref={sentinel} className="flex justify-center">
        {posts.isFetchingNextPage && <Spinner />}
      </div>
    </div>
  );
}
