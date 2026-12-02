import { expect, type Page, test } from '@playwright/test';
import { accounts, API_URL, COMMUNITY, signIn } from './fixtures';

/** Platform console, as the super admin (Selam). */
test.describe.serial('platform console', () => {
  let page: Page;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await signIn(page, accounts.superAdmin.email, '/platform');
  });
  test.afterAll(() => page.close());

  const dialog = () => page.getByRole('dialog').last();
  const submit = () => dialog().locator('button[type="submit"]').click();

  test('overview shows platform numbers and communities', async () => {
    await expect(
      page.getByRole('heading', { name: 'Platform overview' }),
    ).toBeVisible();
    await expect(page.getByText(COMMUNITY).first()).toBeVisible();
  });

  test('suspends and reactivates a user, with a reason', async () => {
    await page.goto('/platform/users');
    await page.getByLabel('Search users').fill('Hanna');
    const row = page.getByRole('listitem', {
      name: new RegExp(accounts.borrower.name),
    });
    await expect(row).toHaveCount(1);
    await expect(page.getByText(accounts.lender.name)).toHaveCount(0);
    await row.click();
    await expect(dialog().getByText('Borrowed')).toBeVisible();

    await dialog().getByRole('button', { name: 'Suspend' }).click();
    await dialog()
      .getByLabel('Reason (kept in the audit log)')
      .fill('Repeated no-shows');
    await submit();
    await expect(
      page.getByText(`${accounts.borrower.name} is suspended`),
    ).toBeVisible();

    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Reactivate' })
      .click();
    await dialog()
      .getByLabel('Reason (kept in the audit log)')
      .fill('Talked it through');
    await submit();
    await expect(
      page.getByText(`${accounts.borrower.name} is active again`),
    ).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('offers no actions on your own account', async () => {
    await page.goto('/platform/users');
    await page.getByLabel('Search users').fill('Selam');
    await page
      .getByRole('listitem', { name: new RegExp(accounts.superAdmin.name) })
      .click();
    await expect(dialog()).toBeVisible();
    await expect(dialog().getByRole('button', { name: 'Suspend' })).toHaveCount(
      0,
    );
    await expect(dialog().getByRole('button', { name: 'Ban' })).toHaveCount(0);
    await page.keyboard.press('Escape');
  });

  test('creates a community (slug from the name) and rejects a taken slug', async () => {
    await page.goto('/platform/communities');
    await page.getByRole('button', { name: 'Create community' }).click();
    await dialog().getByLabel('Name').fill('Kazanchis Neighbors');
    await expect(dialog().getByLabel('Web address')).toHaveValue(
      'kazanchis-neighbors',
    );
    await dialog().getByLabel('City').fill('Addis Ababa');
    await submit();
    await expect(
      page.getByText('Kazanchis Neighbors was created'),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Create community' }).click();
    await dialog().getByLabel('Name').fill('Bole E2E');
    await submit();
    await expect(
      dialog().getByText('That address is already used by another community.'),
    ).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('"Open console" opens the community console on that community', async () => {
    await page.goto('/platform/communities');
    await page
      .locator('[aria-label*="Kazanchis Neighbors"]')
      .getByText('Open console')
      .click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByLabel('Choose a community')).toHaveValue(/.+/);
    await expect(
      page.getByLabel('Choose a community').locator('option:checked'),
    ).toHaveText('Kazanchis Neighbors');
  });

  test('adds a category and a catalog item', async () => {
    await page.goto('/platform/catalog');
    await page.getByRole('button', { name: 'New category' }).click();
    await dialog().getByLabel('Slug').fill('e2e-garden-tools');
    await dialog().getByLabel('English name').fill('Garden tools (E2E)');
    await dialog()
      .getByLabel(/Amharic name/)
      .fill('የአትክልት መሳሪያዎች');
    await submit();
    await expect(page.getByText('Garden tools (E2E) saved')).toBeVisible();

    await page.getByRole('tab', { name: 'Catalog items' }).click();
    await page.getByRole('button', { name: 'New item' }).click();
    await dialog().getByLabel('Slug').fill('e2e-hedge-trimmer');
    await dialog().getByLabel('Category').selectOption({ index: 1 });
    await dialog().getByLabel('English name').fill('Hedge trimmer (E2E)');
    await submit();
    await expect(page.getByText('Hedge trimmer (E2E) saved')).toBeVisible();
  });

  test('turns on the maintenance banner (public setting)', async ({
    request,
  }) => {
    await page.goto('/platform/settings');
    await page.getByText('Show the banner').click();
    await page
      .getByLabel('Message (English)')
      .fill('Short maintenance tonight at 22:00.');
    await page
      .locator('section, form')
      .filter({ hasText: 'Maintenance banner' })
      .last()
      .locator('button[type="submit"]')
      .click();
    await expect(page.getByText('Setting saved')).toBeVisible();
    const settings = await (
      await request.get(`${API_URL}/api/v1/settings/public`)
    ).json();
    expect(settings.maintenance).toMatchObject({ enabled: true });
  });

  test('the platform activity log shows who changed what', async () => {
    await page.goto('/platform/activity');
    await expect(
      page.getByText(accounts.superAdmin.name).first(),
    ).toBeVisible();
    await expect(page.getByText('Kazanchis Neighbors').first()).toBeVisible();
  });
});
