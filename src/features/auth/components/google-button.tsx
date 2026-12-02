'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { authApi } from '@/lib/auth/auth-api';
import type { AuthResult } from '@/lib/auth/types';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { env } from '@/lib/env';

interface GoogleAccounts {
  id: {
    initialize: (options: {
      client_id: string;
      callback: (r: { credential: string }) => void;
      ux_mode?: 'popup';
    }) => void;
    renderButton: (
      element: HTMLElement,
      options: Record<string, unknown>,
    ) => void;
  };
}
declare global {
  interface Window {
    google?: { accounts: GoogleAccounts };
  }
}

const SCRIPT = 'https://accounts.google.com/gsi/client';

function loadScript(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SCRIPT}"]`,
    );
    const script =
      existing ??
      Object.assign(document.createElement('script'), {
        src: SCRIPT,
        async: true,
        defer: true,
      });
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', () =>
      reject(new Error('Google script failed')),
    );
    if (!existing) document.head.appendChild(script);
  });
}

/**
 * Google's official button (Google Identity Services). Hidden when no client
 * ID is configured. The ID token is verified by our API.
 */
export function GoogleButton({
  onSuccess,
}: {
  onSuccess: (result: AuthResult) => void;
}) {
  const t = useTranslations('auth');
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  const errorMessage = useErrorMessage();
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const clientId = env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !container.current) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !container.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          ux_mode: 'popup',
          callback: ({ credential }) => {
            authApi
              .google(credential, locale)
              .then(onSuccess, (e: unknown) => toast.error(errorMessage(e)));
          },
        });
        container.current.innerHTML = '';
        window.google.accounts.id.renderButton(container.current, {
          theme: resolvedTheme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          logo_alignment: 'center',
          locale: locale === 'am' ? 'am' : 'en',
          width: Math.min(400, container.current.offsetWidth || 360),
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [clientId, locale, resolvedTheme, onSuccess, errorMessage]);

  if (!clientId) return null;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" />
        {t('or')}
        <span className="h-px flex-1 bg-border" />
      </div>
      <div ref={container} className="flex min-h-11 justify-center" />
      {failed && (
        <p className="text-center text-xs text-muted-foreground">
          {t('googleUnavailable')}
        </p>
      )}
    </div>
  );
}
