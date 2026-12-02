import { execSync } from 'node:child_process';
import { join } from 'node:path';

/**
 * Before every run: wipe and re-seed lendloop_e2e_test (see
 * lendloop-backend/prisma/seed/web-e2e.ts), so tests always start from the
 * same neighborhood even when the servers are reused.
 */
export default function globalSetup(): void {
  execSync('npm run e2e:web:db', {
    cwd: join(import.meta.dirname, '..', '..', 'lendloop-backend'),
    stdio: 'inherit',
  });
}
