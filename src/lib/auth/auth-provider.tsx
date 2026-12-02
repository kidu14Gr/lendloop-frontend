'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { authApi } from './auth-api';
import { hasSessionCookie } from './session-cookie';
import type { AuthResult, AuthStatus, AuthUser } from './types';

/** Refresh this long before the access token expires. */
const REFRESH_MARGIN_MS = 60_000;
const CHANNEL = 'lendloop-auth';

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  /** A valid access token (refreshed if needed), or null when signed out. */
  getToken: () => Promise<string | null>;
  /** Store the result of sign-in / verify / Google / reset. */
  setSession: (result: AuthResult) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Holds the session in memory: the access token never touches storage, the
 * refresh token lives in an httpOnly cookie the page can't read. Refreshes
 * silently before expiry, restores the session on reload, and keeps tabs in
 * sync (signing out in one tab signs out all).
 */
export function AuthProvider({
  children,
  initialSignedIn,
}: {
  children: React.ReactNode;
  initialSignedIn: boolean;
}) {
  const locale = useLocale();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>(
    initialSignedIn ? 'loading' : 'signedOut',
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const token = useRef<{ value: string; expiresAt: number } | null>(null);
  const inflight = useRef<Promise<string | null> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const channel = useRef<BroadcastChannel | null>(null);
  /** Latest refresh(), for the expiry timer (avoids a circular dependency). */
  const refreshRef = useRef<() => Promise<string | null>>(() =>
    Promise.resolve(null),
  );

  const clear = useCallback(() => {
    token.current = null;
    clearTimeout(timer.current);
    setUser(null);
    setStatus('signedOut');
    queryClient.clear();
  }, [queryClient]);

  const apply = useCallback((result: AuthResult) => {
    token.current = {
      value: result.accessToken,
      expiresAt: new Date(result.accessTokenExpiresAt).getTime(),
    };
    setUser(result.user);
    setStatus('signedIn');
    clearTimeout(timer.current);
    const delay = Math.max(
      5_000,
      token.current.expiresAt - Date.now() - REFRESH_MARGIN_MS,
    );
    timer.current = setTimeout(() => void refreshRef.current(), delay);
  }, []);

  /** One refresh at a time, even if many requests ask together. */
  const refresh = useCallback((): Promise<string | null> => {
    inflight.current ??= authApi
      .refresh(locale)
      .then((result) => {
        apply(result);
        return result.accessToken;
      })
      .catch(() => {
        clear();
        return null;
      })
      .finally(() => {
        inflight.current = null;
      });
    return inflight.current;
  }, [apply, clear, locale]);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  const getToken = useCallback(async () => {
    const current = token.current;
    if (current && current.expiresAt - Date.now() > 10_000)
      return current.value;
    if (status === 'signedOut' && !hasSessionCookie()) return null;
    return refresh();
  }, [refresh, status]);

  const setSession = useCallback(
    (result: AuthResult) => {
      apply(result);
      channel.current?.postMessage({ type: 'signed-in' });
    },
    [apply],
  );

  const signOut = useCallback(async () => {
    await authApi.signOut(locale).catch(() => undefined);
    clear();
    channel.current?.postMessage({ type: 'signed-out' });
  }, [clear, locale]);

  // Restore the session on load; listen to other tabs.
  useEffect(() => {
    if (hasSessionCookie()) void refresh();
    if (typeof BroadcastChannel === 'undefined') return;
    channel.current = new BroadcastChannel(CHANNEL);
    channel.current.onmessage = (event: MessageEvent<{ type: string }>) => {
      if (event.data.type === 'signed-out') clear();
      if (event.data.type === 'signed-in') void refresh();
    };
    return () => {
      channel.current?.close();
      clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once
  }, []);

  const value = useMemo(
    () => ({ status, user, getToken, setSession, signOut }),
    [status, user, getToken, setSession, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
