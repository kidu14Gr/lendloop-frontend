'use client';

import { PackageSearch, Plus, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Stagger, StaggerItem } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Spinner } from '@/components/ui/spinner';
import { useDebounced } from '@/hooks/use-debounced';
import { useInViewCallback } from '@/hooks/use-in-view-callback';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useCategories, useListings } from '../hooks';
import type { ListingFilters } from '../types';
import { ListingCard, ListingCardSkeleton } from './listing-card';

type View = 'all' | 'free' | 'paid' | 'mine';

export function RentalsBrowser() {
  const t = useTranslations('rentals');
  const [search, setSearch] = useState('');
  const [view, setView] = useState<View>('all');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const q = useDebounced(search.trim());

  const filters: ListingFilters = {
    ...(q && { q }),
    ...(categoryId && { categoryId }),
    ...(view === 'free' && { pricing: 'FREE' }),
    ...(view === 'paid' && { pricing: 'PAID' }),
    ...(view === 'mine' && { owner: 'me' }),
  };
  const listings = useListings(filters);
  const categories = useCategories('RENTAL');
  const items = listings.data?.pages.flatMap((p) => p.items) ?? [];

  const loadMore = useCallback(() => {
    if (listings.hasNextPage && !listings.isFetchingNextPage)
      void listings.fetchNextPage();
  }, [listings]);
  const sentinel = useInViewCallback<HTMLDivElement>(
    loadMore,
    Boolean(listings.hasNextPage),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/rentals/new">
            <Plus />
            {t('create')}
          </Link>
        </Button>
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
          label={t('filterLabel')}
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: t('views.all') },
            { value: 'free', label: t('views.free') },
            { value: 'paid', label: t('views.paid') },
            { value: 'mine', label: t('views.mine') },
          ]}
        />
        {categories.data && categories.data.length > 0 && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {[
              { id: undefined, name: t('allCategories') },
              ...categories.data,
            ].map((category) => (
              <button
                key={category.id ?? 'all'}
                type="button"
                onClick={() => setCategoryId(category.id)}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors',
                  categoryId === category.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-card hover:border-primary/40',
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {listings.isError ? (
        <ErrorState error={listings.error} onRetry={() => listings.refetch()} />
      ) : listings.isPending ? (
        <div className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title={view === 'mine' ? t('emptyMine') : t('empty')}
          body={view === 'mine' ? t('emptyMineBody') : t('emptyBody')}
          action={
            <Button asChild>
              <Link href="/rentals/new">
                <Plus />
                {t('create')}
              </Link>
            </Button>
          }
        />
      ) : (
        <Stagger
          key={JSON.stringify(filters)}
          className="grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          step={0.04}
        >
          {items.map((listing) => (
            <StaggerItem key={listing.id} className="h-full">
              <ListingCard listing={listing} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
      <div ref={sentinel} className="flex justify-center py-4">
        {listings.isFetchingNextPage && (
          <Spinner className="size-6 text-muted-foreground" />
        )}
      </div>
    </div>
  );
}
