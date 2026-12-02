'use client';

import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Link, useRouter } from '@/i18n/navigation';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { authApi } from '@/lib/auth/auth-api';
import { safeNext, useFinishSignIn } from '../use-finish-sign-in';
import { AuthCard } from './auth-card';
import { GoogleButton } from './google-button';
import { type AuthMethod, MethodToggle, PhoneField } from './method-toggle';
import { PasswordInput } from './password-input';

export function SignUpForm() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const errorMessage = useErrorMessage();
  const finish = useFinishSignIn();
  const [method, setMethod] = useState<AuthMethod>('email');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const errors = fieldErrors(error);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const sent = await authApi.signUp(
        method === 'email'
          ? { method: 'email', email: email.trim() }
          : { method: 'phone', phone: phone.trim() },
        { password, displayName: name.trim(), locale },
      );
      const query = new URLSearchParams({
        id: sent.verificationId,
        to: sent.destination,
        channel: sent.channel,
        next: safeNext(params.get('next')),
      });
      router.push(`/verify?${query.toString()}` as never);
    } catch (e) {
      setError(e);
    } finally {
      setPending(false);
    }
  }

  const contact = method === 'email' ? email.trim() : phone.trim();
  return (
    <AuthCard
      title={t('signUp.title')}
      subtitle={
        <>
          {t('signUp.haveAccount')}{' '}
          <Link
            href="/sign-in"
            className="font-semibold text-primary hover:underline"
          >
            {t('signUp.signIn')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <MethodToggle
          value={method}
          onChange={(m) => {
            setMethod(m);
            setError(null);
          }}
        />
        <Field id="name" label={t('signUp.name')} error={errors.displayName}>
          <Input
            id="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('signUp.namePlaceholder')}
          />
        </Field>
        {method === 'email' ? (
          <Field id="email" label={t('email')} error={errors.email}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </Field>
        ) : (
          <Field
            id="phone"
            label={t('phone')}
            error={errors.phone}
            hint={t('signUp.phoneHint')}
          >
            <PhoneField
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9 1234 5678"
            />
          </Field>
        )}
        <Field id="password" label={t('passwordLabel')} error={errors.password}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            showStrength
          />
        </Field>
        {error !== null && !Object.keys(errors).length && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {errorMessage(error)}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          className="group w-full"
          disabled={
            pending || name.trim().length < 2 || !contact || password.length < 8
          }
        >
          {pending && <Spinner />}
          {t('signUp.submit')}
          {!pending && (
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          )}
        </Button>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" />
          {t('signUp.privacy')}
        </p>
        <GoogleButton onSuccess={finish} />
      </form>
    </AuthCard>
  );
}
