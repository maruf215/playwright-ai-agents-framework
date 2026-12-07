// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Accounts dashboard', () => {
  test.use({ user: users.bob });

  test('Bob sees only his accounts', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage }) => {
    // 1. Sign in as bob.
    await expect(dashboardPage.welcomeName).toHaveText(users.bob.fullName);
    await expect(dashboardPage.userName).toHaveText(users.bob.fullName);
    await expect(dashboardPage.accountRows).toHaveCount(users.bob.accounts.length);

    const [checking, savings] = users.bob.accounts;
    await expect(dashboardPage.accountNumber(checking.name)).toHaveText(checking.maskedNumber);
    await expect(dashboardPage.accountBalance(checking.name)).toHaveText('$150.75');
    await expect(dashboardPage.accountNumber(savings.name)).toHaveText(savings.maskedNumber);
    await expect(dashboardPage.accountBalance(savings.name)).toHaveText('$800.00');

    // No alice accounts
    for (const account of users.alice.accounts) {
      await expect(dashboardPage.accountRow(account.name)).toHaveCount(0);
    }
  });
});
