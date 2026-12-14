import { z } from 'zod';

/**
 * Public configuration, validated once. NEXT_PUBLIC_* values are inlined at
 * build time, so they must be read as literal `process.env.X` expressions.
 */
const schema = z.object({
  /** API origin. Empty = this site's own address (Vercel proxies /api to the backend). */
  NEXT_PUBLIC_API_URL: z.union([z.url(), z.literal('')]).default(''),
  /**
   * Live updates (long-lived stream) straight to the backend, skipping the Vercel proxy.
   * Uses a Bearer token, not cookies, so a different origin is fine. Empty = API URL.
   */
  NEXT_PUBLIC_REALTIME_URL: z.url().optional(),
  /** Google sign-in (OAuth client ID). Empty = the Google button is hidden. */
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional(),
});

export const env = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, ''),
  NEXT_PUBLIC_REALTIME_URL: process.env.NEXT_PUBLIC_REALTIME_URL || undefined,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID:
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined,
});
