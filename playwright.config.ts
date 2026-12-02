import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests: real Chrome against a real API and a production build of
 * the web app, on their own ports and their own database
 * (`lendloop_e2e_test`), so development data is never touched.
 *
 *   npm run e2e            # everything (starts both servers)
 *   npm run e2e -- --ui    # watch mode
 *
 * Needs Postgres + Redis running (`docker compose up -d` in lendloop-backend)
 * and Google Chrome installed (no Playwright browser download needed).
 */
export const API_URL = 'http://localhost:3100';
export const WEB_URL = 'http://localhost:3101';
const CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './e2e',
  // Tests share one seeded neighborhood, so they run one at a time.
  fullyParallel: false,
  workers: 1,
  retries: CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  globalSetup: './e2e/global-setup.ts',
  use: {
    baseURL: WEB_URL,
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'en-US',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], channel: 'chrome' },
      // Phone layout checks only (tests tagged @mobile).
      grep: /@mobile/,
    },
  ],
  webServer: [
    {
      // API on :3100 against lendloop_e2e_test. Its log (verification codes)
      // is copied to e2e/.api.log for the sign-up test.
      command:
        'npm run build && npm run e2e:web:api 2>&1 | tee ../lendloop-frontend/e2e/.api.log',
      cwd: '../lendloop-backend',
      url: `${API_URL}/health/live`,
      timeout: 180_000,
      reuseExistingServer: !CI,
    },
    {
      command: 'npx next build && npx next start --port 3101',
      env: {
        NEXT_DIST_DIR: '.next-e2e',
        NEXT_PUBLIC_API_URL: API_URL,
        NEXT_PUBLIC_GOOGLE_CLIENT_ID: '',
      },
      url: WEB_URL,
      timeout: 300_000,
      reuseExistingServer: !CI,
    },
  ],
});
