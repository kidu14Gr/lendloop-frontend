'use client';

import { ImageOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { ListingDetail } from '../types';

/** Main photo + thumbnails (desktop); swipeable strip with dots (phones). */
export function PhotoGallery({
  photos,
  title,
}: {
  photos: ListingDetail['photos'];
  title: string;
}) {
  const [index, setIndex] = useState(0);
  if (!photos.length) {
    return (
      <div className="grid aspect-[4/3] place-items-center rounded-3xl border bg-muted text-muted-foreground/60">
        <ImageOff className="size-10" />
      </div>
    );
  }
  const current = photos[Math.min(index, photos.length - 1)]!;
  return (
    <div className="space-y-3">
      {/* Phones: native swipe with snap */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:hidden">
        {photos.map((photo, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo.id}
            src={photo.url}
            alt={`${title} ${i + 1}`}
            className="aspect-[4/3] w-[88%] shrink-0 snap-center rounded-2xl object-cover"
          />
        ))}
      </div>
      {/* Larger screens: crossfading main image + thumbnails */}
      <div className="relative hidden aspect-[4/3] overflow-hidden rounded-3xl border bg-muted sm:block">
        <AnimatePresence mode="popLayout">
          <motion.img
            key={current.id}
            src={current.url}
            alt={title}
            className="absolute inset-0 size-full object-cover"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        </AnimatePresence>
      </div>
      {photos.length > 1 && (
        <div className="hidden gap-2 sm:flex">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${title} ${i + 1}`}
              className={cn(
                'size-16 overflow-hidden rounded-xl border-2 transition-all',
                i === index
                  ? 'border-primary'
                  : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
