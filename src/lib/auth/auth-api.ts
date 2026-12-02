import { ApiError, type ApiErrorBody } from '../api/errors';
import { env } from '../env';
import type { AuthResult, SentCode } from './types';

/**
 * Calls to the public auth endpoints. `credentials: 'include'` lets the
 * browser store and send the httpOnly refresh cookie.
 */
async function post<T>(
  path: string,
  body: unknown,
  locale: string,
): Promise<T> {
  const response = await fetch(
    `${env.NEXT_PUBLIC_API_URL}/api/v1/auth/${path}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': locale,
      },
      body: JSON.stringify(body ?? {}),
    },
  );
  if (response.status === 204) return undefined as T;
  const data = (await response.json().catch(() => undefined)) as unknown;
  if (!response.ok)
    throw new ApiError(response.status, data as Partial<ApiErrorBody>);
  return data as T;
}

export const authApi = {
  signUp: (
    input:
      { method: 'email'; email: string } | { method: 'phone'; phone: string },
    rest: { password: string; displayName: string; locale: string },
  ) => post<SentCode>('sign-up', { ...input, ...rest }, rest.locale),
  verify: (verificationId: string, code: string, locale: string) =>
    post<AuthResult>('verify', { verificationId, code }, locale),
  resend: (verificationId: string, locale: string) =>
    post<SentCode>('resend', { verificationId }, locale),
  signIn: (identifier: string, password: string, locale: string) =>
    post<AuthResult>('sign-in', { identifier, password }, locale),
  google: (idToken: string, locale: string) =>
    post<AuthResult>('google', { idToken }, locale),
  refresh: (locale: string) => post<AuthResult>('refresh', {}, locale),
  signOut: (locale: string) => post<void>('sign-out', {}, locale),
  forgot: (identifier: string, locale: string) =>
    post<SentCode>('password/forgot', { identifier }, locale),
  reset: (
    verificationId: string,
    code: string,
    password: string,
    locale: string,
  ) =>
    post<AuthResult>(
      'password/reset',
      { verificationId, code, password },
      locale,
    ),
};
