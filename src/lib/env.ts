import { z } from 'zod';

/**
 * Public configuration, validated once. NEXT_PUBLIC_* values are inlined at
 * build time, so they must be read as literal `process.env.X` expressions.
 */
const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  /** Google sign-in (OAuth client ID). Empty = the Google button is hidden. */
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional(),
});

export const env = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID:
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined,
});
