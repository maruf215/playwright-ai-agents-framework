// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Accounts dashboard', () => {
  test('Account list shows two accounts with name, type, masked number and balance', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, dashboardPage, user }) => {
    // 1. Inspect account-row elements.
    await expect(dashboardPage.accountRows).toHaveCount(user.accounts.length);

    for (const account of user.accounts) {
      const row = dashboardPage.accountRow(account.name);
      await expect(row).toHaveCount(1);
      await expect(row).toContainText(account.type);
      await expect(dashboardPage.accountNumber(account.name)).toHaveText(account.maskedNumber);
      await expect(dashboardPage.accountBalance(account.name)).toHaveText(
        account.openingBalance.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      );
    }
  });
});
