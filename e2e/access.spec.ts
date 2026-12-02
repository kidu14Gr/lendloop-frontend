import { expect, test } from '@playwright/test';
import { accounts, signIn } from './fixtures';

test('signed-out visitors are sent to sign-in and come back afterwards', async ({
  page,
}) => {
  await page.goto('/admin/members');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin%2Fmembers/);
  await page.getByLabel('Email').fill(accounts.admin.email);
  await page
    .getByLabel('Password', { exact: true })
    .fill('E2e-Neighbors-2026!');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/members/);
});

test('regular members cannot open the admin consoles', async ({ page }) => {
  await signIn(page, accounts.lender.email);
  await page.getByRole('button', { name: 'Profile' }).click();
  await expect(page.getByRole('menuitem', { name: 'Admin' })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await page.goto('/admin');
  await expect(page.getByText('This area is for admins')).toBeVisible();
  await page.goto('/platform');
  await expect(page.getByText('This area is for admins')).toBeVisible();
});

test('community admins get the community console but not the platform one', async ({
  page,
}) => {
  await signIn(page, accounts.admin.email);
  await page.getByRole('button', { name: 'Profile' }).click();
  await expect(
    page.getByRole('menuitem', { name: 'Admin', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('menuitem', { name: 'Platform admin' }),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');

  await page.goto('/platform');
  await expect(page.getByText('This area is for admins')).toBeVisible();
});
