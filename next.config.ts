import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // The Playwright suite builds into its own folder so it never clashes with `next dev`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Self-contained server bundle for the Docker image (see Dockerfile).
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Photos come from signed object-storage URLs; avatars from Google sign-in.
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '8333' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
    ],
  },
};

export default withNextIntl(nextConfig);
