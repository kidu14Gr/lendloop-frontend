import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Page } from '@playwright/test';

export const API_URL = 'http://localhost:3100';

/** Accounts created by lendloop-backend/prisma/seed/web-e2e.ts. */
export const PASSWORD = 'E2e-Neighbors-2026!';
export const accounts = {
  superAdmin: { email: 'super@e2e.lendloop.test', name: 'Selam Platform' },
  admin: { email: 'admin@e2e.lendloop.test', name: 'Almaz Admin' },
  lender: { email: 'lender@e2e.lendloop.test', name: 'Dawit Lender' },
  borrower: { email: 'borrower@e2e.lendloop.test', name: 'Hanna Borrower' },
  applicant: { email: 'applicant@e2e.lendloop.test', name: 'Yonas Applicant' },
} as const;
export const COMMUNITY = 'Bole Neighbors';
export const INVITE_CODE = 'WELCME22';

/** Signs in through the real form and waits for the redirect. */
export async function signIn(page: Page, email: string, next = '/rentals') {
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${next.replace(/[/?]/g, '\\$&')}`));
}

/** The latest verification code e-mailed to `email` (from the API's log). */
export async function latestCode(email: string): Promise<string> {
  const log = join(import.meta.dirname, '.api.log');
  const pattern = new RegExp(
    `To: ${email.replace(/[.+]/g, '\\$&')} \\| [^\\n]*?(\\d{6})`,
    'g',
  );
  let code: string | undefined;
  await expect
    .poll(
      () => {
        const matches = [...readFileSync(log, 'utf8').matchAll(pattern)];
        code = matches.at(-1)?.[1];
        return code;
      },
      { message: `verification code for ${email}`, timeout: 10_000 },
    )
    .toBeTruthy();
  return code!;
}
