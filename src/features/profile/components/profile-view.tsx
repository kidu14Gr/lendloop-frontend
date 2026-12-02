'use client';

import { LogOut, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useCurrentCommunity } from '@/features/communities/use-current-community';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { useRatingSummary, useUpdateMe } from '../hooks';
import { SecuritySection } from './security-section';

export function ProfileView() {
  const t = useTranslations('profile');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { me, community, role, isPending } = useCurrentCommunity();
  const update = useUpdateMe();
  const { signOut } = useAuth();
  const rating = useRatingSummary(me?.id);
  if (isPending || !me)
    return <Skeleton className="mx-auto h-96 max-w-2xl rounded-3xl" />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <section className="flex items-center gap-4 rounded-3xl border bg-card p-5 sm:p-6">
        <Avatar
          name={me.displayName}
          src={me.avatarUrl}
          className="size-16 text-lg"
        />
        <div className="min-w-0 flex-1">
          <h1 className="line-clamp-2 text-xl font-bold break-words sm:text-2xl">
            {me.displayName}
          </h1>
          <p className="truncate text-sm text-muted-foreground">
            {me.email ?? me.phone}
          </p>
          {community && (
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="secondary">{community.name}</Badge>
              {role && role !== 'MEMBER' && <Badge>{t(`roles.${role}`)}</Badge>}
            </div>
          )}
        </div>
        {rating.data && rating.data.summary.count > 0 && (
          <div className="text-center">
            <p className="flex items-center gap-1 text-2xl font-bold">
              <Star className="size-5 fill-primary text-primary" />
              {rating.data.summary.averageRating}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('reviews', { count: rating.data.summary.count })}
            </p>
          </div>
        )}
      </section>

      <DetailsForm
        key={me.id}
        initialName={me.displayName}
        initialBio={me.bio ?? ''}
      />

      <section className="space-y-5 rounded-3xl border bg-card p-5 sm:p-6">
        <h2 className="font-semibold">{t('preferences')}</h2>
        <Field id="language" label={t('language')} hint={t('languageHint')}>
          <Select
            id="language"
            value={locale}
            onChange={(e) => {
              const next = e.target.value as 'en' | 'am';
              update.mutate({ locale: next });
              router.replace(pathname, { locale: next });
            }}
          >
            <option value="en">English</option>
            <option value="am">አማርኛ</option>
          </Select>
        </Field>
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <span>
            <span className="block font-medium">{t('email')}</span>
            <span className="block text-sm text-muted-foreground">
              {t('emailHint')}
            </span>
          </span>
          <input
            type="checkbox"
            className="peer sr-only"
            checked={me.emailNotifications}
            onChange={(e) =>
              update.mutate({ emailNotifications: e.target.checked })
            }
          />
          <span className="relative h-7 w-12 shrink-0 rounded-full bg-muted transition-colors peer-checked:bg-primary peer-focus-visible:ring-4 peer-focus-visible:ring-ring/30 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-background after:shadow after:transition-transform peer-checked:after:translate-x-5" />
        </label>
      </section>

      <SecuritySection hasPassword={me.hasPassword} />

      <Button
        variant="outline"
        className="w-full text-destructive"
        onClick={() => void signOut().then(() => router.replace('/'))}
      >
        <LogOut />
        {t('signOut')}
      </Button>
    </div>
  );
}

/** Name and bio, starting from the saved values. */
function DetailsForm({
  initialName,
  initialBio,
}: {
  initialName: string;
  initialBio: string;
}) {
  const t = useTranslations('profile');
  const errorMessage = useErrorMessage();
  const update = useUpdateMe();
  const [displayName, setDisplayName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  return (
    <form
      className="space-y-5 rounded-3xl border bg-card p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        update.mutate(
          { displayName: displayName.trim(), bio: bio.trim() || null },
          {
            onSuccess: () => toast.success(t('saved')),
            onError: (err) => toast.error(errorMessage(err)),
          },
        );
      }}
    >
      <h2 className="font-semibold">{t('details')}</h2>
      <Field
        id="displayName"
        label={t('displayName')}
        hint={t('displayNameHint')}
      >
        <Input
          id="displayName"
          minLength={2}
          maxLength={120}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
      </Field>
      <Field id="bio" label={t('bio')} optional optionalLabel={t('optional')}>
        <Textarea
          id="bio"
          rows={3}
          maxLength={500}
          placeholder={t('bioPlaceholder')}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
      </Field>
      <Button
        type="submit"
        disabled={update.isPending || displayName.trim().length < 2}
      >
        {update.isPending && <Spinner />}
        {t('save')}
      </Button>
    </form>
  );
}
