import { type NextRequest, NextResponse } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { SESSION_COOKIE } from './lib/auth/session-cookie';

const intl = createIntlMiddleware(routing);

/** Signed-in area. Everything else (landing, sign-in/up…) is public. */
const SIGNED_IN_AREA =
  /^\/(?:am\/|en\/)?(?:rentals|share|loans|messages|notifications|profile|onboarding|admin|platform)(?:\/|$)/;

/**
 * Runs before every page: sends visitors without a session to sign-in (in
 * their language, remembering where they were going), then next-intl locale
 * handling. The API remains the real authority — this is only for UX.
 */
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (SIGNED_IN_AREA.test(pathname) && !request.cookies.has(SESSION_COOKIE)) {
    const prefix = /^\/am(?:\/|$)/.test(pathname) ? '/am' : '';
    const signIn = new URL(`${prefix}/sign-in`, request.url);
    signIn.searchParams.set(
      'next',
      `${pathname.replace(/^\/(?:am|en)(?=\/|$)/, '') || '/'}${search}`,
    );
    return NextResponse.redirect(signIn);
  }
  return intl(request);
}

export const config = {
  // Skip API calls proxied to the backend, Next internals, the service worker and static files.
  matcher: ['/((?!api/|health/|_next|_vercel|sw\\.js|.*\\..*).*)'],
};
