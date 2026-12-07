// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking] = users.alice.accounts;

test.describe('Accounts dashboard', () => {
  test('Account link opens account details', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, accountDetailsPage }) => {
    // 1. Click 'Everyday Checking' account-link.
    await expect(dashboardPage.accountRows).toHaveCount(users.alice.accounts.length);
    await dashboardPage.openAccount(checking.name);

    await expect(loggedInPage).toHaveURL(new RegExp(`/account\\?id=${checking.id}$`));
    await expect(accountDetailsPage.accountName).toHaveText(checking.name);
    await expect(accountDetailsPage.accountType).toHaveText(checking.type);
    await expect(accountDetailsPage.accountNumber).toHaveText(checking.maskedNumber);
  });
});
