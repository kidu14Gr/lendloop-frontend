'use client';

import { Mail, MessageSquareText } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/errors';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { authApi } from '@/lib/auth/auth-api';
import { useCountdown } from '../use-countdown';
import { useFinishSignIn } from '../use-finish-sign-in';
import { AuthCard } from './auth-card';
import { OtpInput } from './otp-input';

export function VerifyForm() {
  const t = useTranslations('auth.verify');
  const locale = useLocale();
  const params = useSearchParams();
  const errorMessage = useErrorMessage();
  const finish = useFinishSignIn();
  const [id, setId] = useState(params.get('id') ?? '');
  const [to, setTo] = useState(params.get('to') ?? '');
  const channel = params.get('channel') === 'SMS' ? 'SMS' : 'EMAIL';
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState(() => Date.now() + 60_000);
  const [resent, setResent] = useState(false);
  const wait = useCountdown(resendAt);

  if (!id) {
    return (
      <AuthCard title={t('missingTitle')} subtitle={t('missingBody')}>
        <Button asChild size="lg" className="w-full">
          <Link href="/sign-up">{t('startOver')}</Link>
        </Button>
      </AuthCard>
    );
  }

  async function submit(value = code) {
    if (value.length !== 6 || pending) return;
    setPending(true);
    setError(null);
    try {
      finish(await authApi.verify(id, value, locale));
    } catch (e) {
      setError(errorMessage(e));
      setCode('');
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    setError(null);
    try {
      const sent = await authApi.resend(id, locale);
      setId(sent.verificationId);
      setTo(sent.destination);
      setResendAt(Date.now() + sent.resendAfterSeconds * 1000);
      setResent(true);
      setCode('');
    } catch (e) {
      if (
        e instanceof ApiError &&
        typeof e.params?.retryAfterSeconds === 'number'
      ) {
        setResendAt(Date.now() + e.params.retryAfterSeconds * 1000);
      }
      setError(errorMessage(e));
    }
  }

  const Icon = channel === 'SMS' ? MessageSquareText : Mail;
  return (
    <AuthCard
      title={t('title')}
      subtitle={
        <span className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <Icon className="size-5" />
          </span>
          <span>
            {channel === 'SMS' ? t('sentSms') : t('sentEmail')}{' '}
            <span dir="ltr" className="font-semibold text-foreground">
              {to}
            </span>
          </span>
        </span>
      }
    >
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <OtpInput
          value={code}
          onChange={setCode}
          onComplete={(c) => void submit(c)}
          disabled={pending}
          invalid={!!error}
          label={t('codeLabel')}
        />
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        {resent && !error && (
          <p
            role="status"
            className="rounded-xl bg-accent/10 px-4 py-3 text-sm text-accent-foreground dark:text-accent"
          >
            {t('resent')}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={pending || code.length !== 6}
        >
          {pending && <Spinner />}
          {t('submit')}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t('noCode')}{' '}
          {wait > 0 ? (
            <span className="tabular-nums">
              {t('resendIn', { seconds: wait })}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => void resend()}
              className="font-semibold text-primary hover:underline"
            >
              {t('resend')}
            </button>
          )}
        </p>
        <p className="text-center text-xs text-muted-foreground">
          {t('expires')}
        </p>
      </form>
    </AuthCard>
  );
}
