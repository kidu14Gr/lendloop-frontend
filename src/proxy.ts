import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

const intl = createIntlMiddleware(routing);

/** Signed-in area. Everything else (landing, sign-in/up) is public. */
const SIGNED_IN_SECTIONS =
  'rentals|share|loans|messages|notifications|profile|onboarding|admin';
const isSignedInArea = createRouteMatcher([
  `/(${SIGNED_IN_SECTIONS})(.*)`,
  `/:locale(en|am)/(${SIGNED_IN_SECTIONS})(.*)`,
]);

/**
 * Runs before every page: Clerk sign-in protection, then next-intl locale
 * handling (prefix, cookie, redirects).
 */
export default clerkMiddleware(async (auth, request) => {
  if (isSignedInArea(request)) {
    const { userId } = await auth();
    if (!userId) {
      // Send visitors to the sign-in page in the language they were browsing.
      const prefix = request.nextUrl.pathname.startsWith('/am') ? '/am' : '';
      const signIn = new URL(`${prefix}/sign-in`, request.url);
      signIn.searchParams.set('redirect_url', request.url);
      return NextResponse.redirect(signIn);
    }
  }
  return intl(request);
});

export const config = {
  // Skip Next internals and static files.
  matcher: ['/((?!_next|_vercel|sw\\.js|.*\\..*).*)'],
};
