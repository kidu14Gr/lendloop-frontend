/** The API's harmless `ll_session` flag cookie (set next to the httpOnly refresh cookie). */
export const SESSION_COOKIE = 'll_session';

export function hasSessionCookie(): boolean {
  return (
    typeof document !== 'undefined' &&
    document.cookie.split('; ').some((c) => c.startsWith(`${SESSION_COOKIE}=`))
  );
}
