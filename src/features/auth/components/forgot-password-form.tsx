'use client';

import { ArrowLeft, KeyRound } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Link } from '@/i18n/navigation';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { authApi } from '@/lib/auth/auth-api';
import type { SentCode } from '@/lib/auth/types';
import { useCountdown } from '../use-countdown';
import { useFinishSignIn } from '../use-finish-sign-in';
import { AuthCard } from './auth-card';
import { type AuthMethod, MethodToggle, PhoneField } from './method-toggle';
import { OtpInput } from './otp-input';
import { PasswordInput } from './password-input';

/** Step 1: email or phone. Step 2: the code plus a new password. */
export function ForgotPasswordForm() {
  const t = useTranslations('auth.forgot');
  const tAuth = useTranslations('auth');
  const locale = useLocale();
  const errorMessage = useErrorMessage();
  const finish = useFinishSignIn();
  const [method, setMethod] = useState<AuthMethod>('email');
  const [identifier, setIdentifier] = useState('');
  const [sent, setSent] = useState<SentCode | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [resendAt, setResendAt] = useState(0);
  const wait = useCountdown(resendAt);
  const errors = fieldErrors(error);

  async function requestCode(event?: React.FormEvent) {
    event?.preventDefault();
    setPending(true);
    setError(null);
    try {
      const value =
        method === 'phone'
          ? `+251${identifier.trim().replace(/^\+?251|^0/, '')}`
          : identifier.trim();
      const result = await authApi.forgot(value, locale);
      setSent(result);
      setResendAt(Date.now() + result.resendAfterSeconds * 1000);
    } catch (e) {
      setError(e);
    } finally {
      setPending(false);
    }
  }

  async function reset(event: React.FormEvent) {
    event.preventDefault();
    if (!sent) return;
    setPending(true);
    setError(null);
    try {
      finish(await authApi.reset(sent.verificationId, code, password, locale));
    } catch (e) {
      setError(e);
    } finally {
      setPending(false);
    }
  }

  const alert = error !== null && !Object.keys(errors).length && (
    <p
      role="alert"
      className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
    >
      {errorMessage(error)}
    </p>
  );
  const back = (
    <Link
      href="/sign-in"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" />
      {t('back')}
    </Link>
  );

  if (!sent) {
    return (
      <AuthCard title={t('title')} subtitle={t('subtitle')}>
        <form onSubmit={requestCode} className="space-y-5" noValidate>
          <MethodToggle
            value={method}
            onChange={(m) => {
              setMethod(m);
              setIdentifier('');
              setError(null);
            }}
          />
          {method === 'email' ? (
            <Field id="identifier" label={tAuth('email')}>
              <Input
                id="identifier"
                type="email"
                autoComplete="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
              />
            </Field>
          ) : (
            <Field id="identifier" label={tAuth('phone')}>
              <PhoneField
                id="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="9 1234 5678"
              />
            </Field>
          )}
          {alert}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={pending || !identifier.trim()}
          >
            {pending ? <Spinner /> : <KeyRound />}
            {t('send')}
          </Button>
          <div className="text-center">{back}</div>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t('resetTitle')}
      subtitle={
        <>
          {t('sentTo')}{' '}
          <span dir="ltr" className="font-semibold text-foreground">
            {sent.destination}
          </span>
          . {t('ifExists')}
        </>
      }
    >
      <form onSubmit={reset} className="space-y-5" noValidate>
        <OtpInput
          value={code}
          onChange={setCode}
          disabled={pending}
          invalid={error !== null && !Object.keys(errors).length}
          label={t('codeLabel')}
        />
        <Field
          id="new-password"
          label={t('newPassword')}
          error={errors.password}
        >
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            showStrength
          />
        </Field>
        {alert}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={pending || code.length !== 6 || password.length < 8}
        >
          {pending && <Spinner />}
          {t('reset')}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {wait > 0 ? (
            <span className="tabular-nums">
              {tAuth('verify.resendIn', { seconds: wait })}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => void requestCode()}
              className="font-semibold text-primary hover:underline"
            >
              {tAuth('verify.resend')}
            </button>
          )}
        </p>
        <div className="text-center">{back}</div>
      </form>
    </AuthCard>
  );
}
