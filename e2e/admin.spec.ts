import { expect, type Page, test } from '@playwright/test';
import { accounts, COMMUNITY, INVITE_CODE, signIn } from './fixtures';

/** Community console, as the neighborhood's admin (Almaz). Runs in order on the seeded data. */
test.describe.serial('community console', () => {
  let page: Page;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await signIn(page, accounts.admin.email, '/admin');
  });
  test.afterAll(() => page.close());

  const dialog = () => page.getByRole('dialog');
  const submit = () => dialog().locator('button[type="submit"]').click();
  const card = (name: string) =>
    page.getByRole('listitem', { name: new RegExp(name) });

  test('overview shows the numbers and what needs attention', async () => {
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await expect(page.getByText(COMMUNITY).first()).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Needs your attention' }),
    ).toBeVisible();
    await expect(page.getByText('Loans in the last 30 days')).toBeVisible();
  });

  test('approves a pending application', async () => {
    await page.goto('/admin/members?tab=pending');
    const yonas = card(accounts.applicant.name);
    await expect(
      yonas.getByText('Bole, near Edna Mall, house 214'),
    ).toBeVisible();
    await expect(yonas.getByText('I live two doors from Almaz.')).toBeVisible();
    await yonas.getByRole('button', { name: 'Approve' }).click();
    await expect(
      page.getByText(`${accounts.applicant.name} is now a member`),
    ).toBeVisible();
    await expect(card(accounts.applicant.name)).toHaveCount(0);
  });

  test('changes a role, suspends and reinstates a member', async () => {
    await page.goto('/admin/members?tab=active');
    await card(accounts.lender.name)
      .getByRole('combobox')
      .selectOption('MODERATOR');
    await dialog().getByRole('button', { name: 'Change role' }).click();
    await expect(
      page.getByText(`${accounts.lender.name} is now a Moderator`),
    ).toBeVisible();

    await card(accounts.borrower.name)
      .getByRole('button', { name: 'Suspend' })
      .click();
    await dialog()
      .getByLabel(/Reason/)
      .fill('Testing suspension');
    await submit();
    await expect(
      page.getByText(`${accounts.borrower.name} was suspended`),
    ).toBeVisible();

    await page.goto('/admin/members?tab=suspended');
    await card(accounts.borrower.name)
      .getByRole('button', { name: 'Reinstate' })
      .click();
    await expect(
      page.getByText(`${accounts.borrower.name} is active again`),
    ).toBeVisible();
  });

  test('offers no actions on your own membership', async () => {
    await page.goto('/admin/members?tab=active');
    const me = card(accounts.admin.name);
    await expect(me).toBeVisible();
    await expect(me.getByRole('button', { name: 'Suspend' })).toHaveCount(0);
  });

  test('resolves a report', async () => {
    await page.goto('/admin/reports');
    await expect(
      page.getByText('The second battery does not charge.'),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Resolve' }).click();
    await dialog()
      .getByLabel('What did you do?')
      .fill('Asked Dawit to replace the battery.');
    await submit();
    await expect(page.getByText('Report resolved')).toBeVisible();
    await page.getByRole('tab', { name: 'Resolved' }).click();
    await expect(
      page.getByText('Asked Dawit to replace the battery.'),
    ).toBeVisible();
  });

  test('resolves a loan dispute', async () => {
    await page.goto('/admin/disputes');
    await expect(page.getByText('Cordless drill')).toBeVisible();
    await page.getByRole('button', { name: 'Resolve dispute' }).click();
    await dialog().getByText('The item was returned').click();
    await dialog()
      .getByLabel('Note for both neighbors')
      .fill('Both confirmed the drill is back.');
    await submit();
    await expect(page.getByText('Dispute resolved')).toBeVisible();
  });

  test('creates and revokes invite codes', async () => {
    await page.goto('/admin/invites');
    await expect(card(INVITE_CODE)).toBeVisible();
    await page.getByRole('button', { name: 'New code' }).click();
    await dialog()
      .getByLabel(/Maximum uses/)
      .fill('5');
    await submit();
    await expect(page.getByText(/Code [A-Z0-9]{8} created/)).toBeVisible();

    await card(INVITE_CODE).getByRole('button', { name: 'Revoke' }).click();
    await dialog().getByRole('button', { name: 'Revoke' }).click();
    await expect(page.getByText('Code revoked')).toBeVisible();
  });

  test('saves community settings', async () => {
    await page.goto('/admin/settings');
    await page.getByLabel('City').fill('Addis Ababa, Bole');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Settings saved')).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('City')).toHaveValue('Addis Ababa, Bole');
  });

  test('the activity log records every action above', async () => {
    await page.goto('/admin/activity');
    for (const text of [
      'approved a member',
      "changed a member's role",
      'suspended a member',
      'resolved a report',
      'resolved a loan dispute',
      'created an invite code',
    ]) {
      await expect(page.getByText(text).first()).toBeVisible();
    }
  });
});
