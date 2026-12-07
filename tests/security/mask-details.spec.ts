// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Security', () => {
  test('Account numbers masked on account details', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, accountDetailsPage }) => {
    // 1. Open each account.
    for (const account of users.alice.accounts) {
      await dashboardPage.goto();
      await dashboardPage.openAccount(account.name);

      await expect(accountDetailsPage.accountName).toHaveText(account.name);
      await expect(accountDetailsPage.accountNumber).toHaveText(account.maskedNumber);
      await expect(accountDetailsPage.accountNumber).toHaveText(/^\*{4}\d{4}$/);
      await expect(loggedInPage.locator('body')).not.toHaveText(/\d{9,}/);
    }
  });
});
