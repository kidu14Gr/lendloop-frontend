'use client';

import { ArrowRight } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Link, useRouter } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/errors';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { authApi } from '@/lib/auth/auth-api';
import { safeNext, useFinishSignIn } from '../use-finish-sign-in';
import { AuthCard } from './auth-card';
import { GoogleButton } from './google-button';
import { type AuthMethod, MethodToggle, PhoneField } from './method-toggle';
import { PasswordInput } from './password-input';

export function SignInForm() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const errorMessage = useErrorMessage();
  const finish = useFinishSignIn();
  const [method, setMethod] = useState<AuthMethod>('email');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      finish(
        await authApi.signIn(
          method === 'phone'
            ? `+251${identifier.replace(/^\+?251|^0/, '')}`
            : identifier.trim(),
          password,
          locale,
        ),
      );
    } catch (e) {
      if (e instanceof ApiError && e.code === 'ACCOUNT_NOT_VERIFIED') {
        const p = e.params as {
          verificationId: string;
          channel: string;
          destination: string;
        };
        const query = new URLSearchParams({
          id: p.verificationId,
          to: p.destination,
          channel: p.channel,
          next: safeNext(params.get('next')),
        });
        router.push(`/verify?${query.toString()}` as never);
        return;
      }
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard
      title={t('signIn.title')}
      subtitle={
        <>
          {t('signIn.noAccount')}{' '}
          <Link
            href={{
              pathname: '/sign-up',
              query: params.get('next') ? { next: params.get('next')! } : {},
            }}
            className="font-semibold text-primary hover:underline"
          >
            {t('signIn.createOne')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <MethodToggle
          value={method}
          onChange={(m) => {
            setMethod(m);
            setIdentifier('');
            setError(null);
          }}
        />
        {method === 'email' ? (
          <Field id="identifier" label={t('email')}>
            <Input
              id="identifier"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </Field>
        ) : (
          <Field id="identifier" label={t('phone')}>
            <PhoneField
              id="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="9 1234 5678"
              required
            />
          </Field>
        )}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <label htmlFor="password" className="text-sm font-medium">
              {t('passwordLabel')}
            </label>
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary hover:underline"
            >
              {t('signIn.forgot')}
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          className="group w-full"
          disabled={pending || !identifier.trim() || !password}
        >
          {pending ? <Spinner /> : null}
          {t('signIn.submit')}
          {!pending && (
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          )}
        </Button>
        <GoogleButton onSuccess={finish} />
      </form>
    </AuthCard>
  );
}
