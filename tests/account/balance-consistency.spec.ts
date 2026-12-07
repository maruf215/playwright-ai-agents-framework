// spec: specs/account-details.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Account details', () => {
  test('Balance on details matches dashboard after transfers', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, transferPage, accountDetailsPage }) => {
    // 1. Transfer, compare details balance with dashboard balance.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '100' });
    await expect(transferPage.successMessage).toContainText('TRF-');

    await dashboardPage.goto();
    await expect(dashboardPage.accountBalance(checking.name)).toHaveText('$2,400.00');
    await expect(dashboardPage.accountBalance(savings.name)).toHaveText('$10,100.00');

    for (const account of [checking, savings]) {
      const dashboardBalance = (await dashboardPage.accountBalance(account.name).textContent())?.trim();
      expect(dashboardBalance).toBeTruthy();

      await accountDetailsPage.goto(account.id);
      await expect(accountDetailsPage.balance).toHaveText(dashboardBalance!);

      await accountDetailsPage.backLink.click();
      await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    }
  });
});
