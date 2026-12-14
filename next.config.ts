import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // The Playwright suite builds into its own folder so it never clashes with `next dev`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Self-contained server bundle for the Docker image (see Dockerfile). Vercel builds its own.
  output: process.env.VERCEL ? undefined : 'standalone',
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
  // Free hosting (Vercel + Render): the browser talks to the API through this site's own
  // address, so the sign-in cookie stays first-party. Set API_PROXY_TARGET on Vercel to the
  // Render URL and leave NEXT_PUBLIC_API_URL empty. Unset (local dev, Docker): no proxy.
  async rewrites() {
    const target = process.env.API_PROXY_TARGET?.replace(/\/$/, '');
    if (!target) return [];
    return [
      { source: '/api/:path*', destination: `${target}/api/:path*` },
      { source: '/health/:path*', destination: `${target}/health/:path*` },
    ];
  },
};

export default withNextIntl(nextConfig);
