'use client';

import { ImageOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/navigation';
import type { ListingSummary } from '../types';
import { PriceTag } from './price-tag';

export function ListingCard({ listing }: { listing: ListingSummary }) {
  const t = useTranslations('listing');
  return (
    <Link
      href={`/rentals/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {listing.coverPhotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.coverPhotoUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center text-muted-foreground/60">
            <ImageOff className="size-8" />
          </div>
        )}
        <Badge
          variant="secondary"
          className="absolute top-3 left-3 bg-background/85 backdrop-blur"
        >
          {listing.category.name}
        </Badge>
        {listing.status !== 'ACTIVE' && (
          <Badge
            variant="destructive"
            className="absolute top-3 right-3 bg-background/90"
          >
            {t(`status.${listing.status}`)}
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 leading-snug font-semibold">
          {listing.title}
        </h3>
        <PriceTag pricing={listing.pricing} className="text-sm" />
        <div className="mt-auto flex items-center gap-2 pt-2 text-sm text-muted-foreground">
          <Avatar
            name={listing.owner.displayName}
            src={listing.owner.avatarUrl}
            className="size-6 text-[10px]"
          />
          <span className="truncate">{listing.owner.displayName}</span>
        </div>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-6 w-1/2 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
