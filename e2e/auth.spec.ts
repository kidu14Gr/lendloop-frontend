import { expect, test } from '@playwright/test';
import {
  accounts,
  COMMUNITY,
  INVITE_CODE,
  latestCode,
  PASSWORD,
  signIn,
} from './fixtures';

/** A new neighbor: sign up → e-mail code → onboarding → join request → password reset. */
test.describe.serial('sign-up, verification and password reset', () => {
  const email = `newbie+${Date.now()}@e2e.lendloop.test`;
  const newPassword = 'Jebena-Coffee-Ceremony-9';

  test('signs up with email and verifies the 6-digit code', async ({
    page,
  }) => {
    await page.goto('/sign-up');
    await expect(
      page.getByRole('heading', { name: 'Join your neighbors' }),
    ).toBeVisible();
    await page.getByLabel('Your name').fill('Tigist Newbie');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page).toHaveURL(/\/verify\?/);
    await expect(
      page.getByRole('heading', { name: 'Enter your code' }),
    ).toBeVisible();
    const code = await latestCode(email);
    await page.getByLabel('Verification code 1').click();
    await page.keyboard.type(code);

    // Verified and signed in, but not a member yet → onboarding.
    await expect(page).toHaveURL(/\/onboarding/);
    await expect(
      page.getByRole('heading', { name: 'Join your neighborhood' }),
    ).toBeVisible();
  });

  test('requests to join the community', async ({ page }) => {
    await signIn(page, email, '/onboarding');
    await page.getByRole('button', { name: new RegExp(COMMUNITY) }).click();
    await page
      .getByLabel('Your address in the neighborhood')
      .fill('Bole, behind the bakery, house 7');
    await page.getByLabel(/Invite code/).fill(INVITE_CODE.toLowerCase());
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(
      page.getByRole('heading', { name: 'Request sent!' }),
    ).toBeVisible();
  });

  test('resets a forgotten password with a code and signs in', async ({
    page,
  }) => {
    await page.goto('/forgot-password');
    await page.getByLabel('Email').fill(email);
    await page.getByRole('button', { name: 'Send reset code' }).click();
    await expect(
      page.getByRole('heading', { name: 'Choose a new password' }),
    ).toBeVisible();
    const code = await latestCode(email);
    await page.getByLabel('Reset code 1').click();
    await page.keyboard.type(code);
    await page.getByLabel('New password', { exact: true }).fill(newPassword);
    await page.getByRole('button', { name: 'Reset and sign in' }).click();
    await expect(page).toHaveURL(/\/onboarding/);
  });
});

test('rejects a wrong password without saying which part was wrong', async ({
  page,
}) => {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(accounts.borrower.email);
  await page.getByLabel('Password', { exact: true }).fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText(
    'That email/phone and password don’t match.',
  );
});

test('a member signs in, lands on Rentals and signs out', async ({ page }) => {
  await signIn(page, accounts.borrower.email);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Profile' }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/rentals');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Frentals/);
});
