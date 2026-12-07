// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Accounts dashboard', () => {
  test('Balances use USD formatting with thousands separator', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, user }) => {
    // 1. Read account-balance cells.
    const [checking, savings] = user.accounts;
    await expect(dashboardPage.accountBalance(checking.name)).toHaveText('$2,500.00');
    await expect(dashboardPage.accountBalance(savings.name)).toHaveText('$10,000.00');
  });
});
