// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking] = users.alice.accounts;

test.describe('Account details', () => {
  test('Back to accounts link returns to dashboard', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, accountDetailsPage }) => {
    await dashboardPage.openAccount(checking.name);
    await expect(accountDetailsPage.accountName).toHaveText(checking.name);

    // 1. Click back-to-accounts.
    await accountDetailsPage.backLink.click();

    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.heading).toBeVisible();
  });
});
