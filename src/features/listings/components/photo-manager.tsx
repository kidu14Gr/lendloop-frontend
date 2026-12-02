'use client';

import { ImagePlus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { useDeletePhoto, useUploadPhoto } from '../hooks';
import type { ListingDetail } from '../types';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic';
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_PHOTOS = 8;

/** Owner: add (up to 8) and remove photos. The first photo is the cover. */
export function PhotoManager({ listing }: { listing: ListingDetail }) {
  const t = useTranslations('listing.photos');
  const errorMessage = useErrorMessage();
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadPhoto(listing.id);
  const remove = useDeletePhoto(listing.id);

  async function onFiles(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - listing.photos.length;
    for (const file of Array.from(files).slice(0, room)) {
      if (file.size > MAX_BYTES) {
        toast.error(t('tooLarge', { name: file.name }));
        continue;
      }
      try {
        await upload.mutateAsync(file);
      } catch (error) {
        toast.error(errorMessage(error));
        break;
      }
    }
    if (input.current) input.current.value = '';
  }

  return (
    <section className="space-y-3 rounded-3xl border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">{t('title')}</h2>
          <p className="text-sm text-muted-foreground">
            {t('hint', { count: listing.photos.length, max: MAX_PHOTOS })}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={upload.isPending || listing.photos.length >= MAX_PHOTOS}
          onClick={() => input.current?.click()}
        >
          {upload.isPending ? <Spinner /> : <ImagePlus />}
          {t('add')}
        </Button>
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          multiple
          hidden
          onChange={(e) => void onFiles(e.target.files)}
        />
      </div>
      {listing.photos.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {listing.photos.map((photo, i) => (
            <li
              key={photo.id}
              className="group relative aspect-square overflow-hidden rounded-xl border"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="" className="size-full object-cover" />
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-semibold">
                  {t('cover')}
                </span>
              )}
              <button
                type="button"
                aria-label={t('remove')}
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(photo.id, {
                    onError: (e) => toast.error(errorMessage(e)),
                  })
                }
                className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-background/90 text-destructive opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
