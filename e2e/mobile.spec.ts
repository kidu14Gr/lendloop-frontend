import { expect, type Page, test } from '@playwright/test';
import { accounts, signIn } from './fixtures';

/** No sideways scrolling on a phone. */
async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

test('sign-in fits a phone, photo banner on top @mobile', async ({ page }) => {
  await page.goto('/sign-in');
  await expect(
    page.getByRole('heading', { name: 'Welcome back' }),
  ).toBeVisible();
  await expect(page.getByRole('img', { name: /jebena/ }).first()).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('community console works on a phone @mobile', async ({ page }) => {
  await signIn(page, accounts.admin.email, '/admin');
  await expect(page.getByRole('navigation', { name: 'admin' })).toBeVisible();
  await expectNoHorizontalScroll(page);
  await page.getByRole('link', { name: /Members/ }).click();
  await expect(page).toHaveURL(/\/admin\/members/);
  await expectNoHorizontalScroll(page);
});

test('platform console works on a phone @mobile', async ({ page }) => {
  await signIn(page, accounts.superAdmin.email, '/platform');
  await expect(
    page.getByRole('navigation', { name: 'platform' }),
  ).toBeVisible();
  await expectNoHorizontalScroll(page);
});
