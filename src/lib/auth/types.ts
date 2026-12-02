export interface AuthUser {
  id: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  locale: 'en' | 'am';
}

/** What sign-in endpoints return (the refresh token stays in an httpOnly cookie). */
export interface AuthResult {
  accessToken: string;
  accessTokenExpiresAt: string;
  user: AuthUser;
}

/** Returned when a code was sent ("we sent a code to …"). */
export interface SentCode {
  verificationId: string;
  channel: 'EMAIL' | 'SMS';
  destination: string;
  expiresAt: string;
  resendAfterSeconds: number;
}

export type AuthStatus = 'loading' | 'signedIn' | 'signedOut';
