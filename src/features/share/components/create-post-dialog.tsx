'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useCategories } from '@/features/listings/hooks';
import { useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { fromDateTimeInput } from '@/lib/format';
import { useCreateSharePost } from '../hooks';
import type { SharePostType } from '../types';

const LIFETIMES = [24, 72, 168];

export function CreatePostDialog() {
  const t = useTranslations('share.create');
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const categories = useCategories('SHARE');
  const create = useCreateSharePost();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<SharePostType>('NEED');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [neededBy, setNeededBy] = useState('');
  const [hours, setHours] = useState(72);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    create.mutate(
      {
        type,
        title: title.trim(),
        body: body.trim() || undefined,
        categoryId: categoryId || undefined,
        neededBy:
          type === 'NEED' && neededBy
            ? (fromDateTimeInput(neededBy) ?? undefined)
            : undefined,
        expiresInHours: hours,
      },
      {
        onSuccess: (post) => {
          toast.success(t('posted'));
          setOpen(false);
          setTitle('');
          setBody('');
          router.push(`/share/${post.id}`);
        },
        onError: (e) => toast.error(errorMessage(e)),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="accent" className="w-full sm:w-auto">
          <Plus />
          {t('button')}
        </Button>
      </DialogTrigger>
      <DialogContent title={t('title')} description={t('subtitle')}>
        <form onSubmit={submit} className="space-y-4">
          <Segmented
            label={t('title')}
            value={type}
            onChange={setType}
            options={[
              { value: 'NEED', label: t('need') },
              { value: 'OFFER', label: t('offer') },
            ]}
          />
          <Field id="post-title" label={t('what')}>
            <Input
              id="post-title"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t(
                type === 'NEED' ? 'needPlaceholder' : 'offerPlaceholder',
              )}
            />
          </Field>
          <Field
            id="post-body"
            label={t('details')}
            optional
            optionalLabel={t('optional')}
          >
            <Textarea
              id="post-body"
              rows={3}
              maxLength={2000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </Field>
          <div className="grid gap-4 min-[420px]:grid-cols-2">
            <Field
              id="post-category"
              label={t('category')}
              optional
              optionalLabel={t('optional')}
            >
              <Select
                id="post-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">—</option>
                {categories.data
                  ?.flatMap((top) => [top, ...top.children])
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </Select>
            </Field>
            <Field id="post-lifetime" label={t('lifetime')}>
              <Select
                id="post-lifetime"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
              >
                {LIFETIMES.map((h) => (
                  <option key={h} value={h}>
                    {t('hours', { count: h })}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          {type === 'NEED' && (
            <Field
              id="post-needed"
              label={t('neededBy')}
              optional
              optionalLabel={t('optional')}
            >
              <Input
                id="post-needed"
                type="datetime-local"
                value={neededBy}
                onChange={(e) => setNeededBy(e.target.value)}
              />
            </Field>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={title.trim().length < 3 || create.isPending}
          >
            {create.isPending && <Spinner />}
            {t('submit')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
