import { defineRouting } from 'next-intl/routing';

/**
 * Languages of the web app. Must match the backend's SUPPORTED_LOCALES.
 * English URLs have no prefix (`/rentals`); Amharic ones do (`/am/rentals`).
 * The header toggle switches between them and remembers the choice in a cookie.
 */
export const routing = defineRouting({
  locales: ['en', 'am'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
});

export type AppLocale = (typeof routing.locales)[number];
