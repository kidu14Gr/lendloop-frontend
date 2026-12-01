'use client';

import { ArrowLeft, Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { useApplyToCommunity, useCommunities } from '../hooks';

export function ApplyForm({
  communityId,
  onBack,
}: {
  communityId: string;
  onBack: () => void;
}) {
  const t = useTranslations('onboarding.form');
  const errorMessage = useErrorMessage();
  const community = useCommunities().data?.items.find(
    (c) => c.id === communityId,
  );
  const apply = useApplyToCommunity();
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const needsCode = community?.settings.requireInviteCode ?? false;
  const errors = fieldErrors(apply.error);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    apply.mutate(
      {
        communityId,
        addressLine: address.trim(),
        applicantNote: note.trim() || undefined,
        inviteCode: inviteCode.trim() || undefined,
      },
      { onError: (error) => toast.error(errorMessage(error)) },
    );
  }

  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <button
          type="button"
          onClick={onBack}
          className="mb-2 flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {t('change')}
        </button>
        <CardTitle className="text-xl sm:text-2xl">
          {t('title', { name: community?.name ?? '' })}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <Field
            id="address"
            label={t('address')}
            hint={t('addressHint')}
            error={errors.addressLine}
          >
            <Input
              id="address"
              required
              minLength={3}
              maxLength={255}
              autoComplete="street-address"
              placeholder={t('addressPlaceholder')}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              aria-invalid={Boolean(errors.addressLine)}
            />
          </Field>
          <Field
            id="note"
            label={t('note')}
            optional
            optionalLabel={t('optional')}
            error={errors.applicantNote}
          >
            <Textarea
              id="note"
              maxLength={500}
              placeholder={t('notePlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
          {needsCode && (
            <Field
              id="invite"
              label={t('inviteCode')}
              hint={t('inviteHint')}
              error={errors.inviteCode}
            >
              <Input
                id="invite"
                required
                autoCapitalize="characters"
                className="font-mono tracking-widest uppercase"
                placeholder="K7MQ-2XRA"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
              />
            </Field>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={
              apply.isPending ||
              address.trim().length < 3 ||
              (needsCode && !inviteCode.trim())
            }
          >
            {apply.isPending ? <Spinner /> : <Send />}
            {t('submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
