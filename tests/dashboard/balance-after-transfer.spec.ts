// spec: specs/accounts-dashboard.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';

test.describe('Accounts dashboard', () => {
  test('Balances reflect a completed transfer, then reset after re-login', { tag: ['@regression'] }, async ({ loggedInPage, dashboardPage, transferPage, loginPage, user }) => {
    const [checking, savings] = user.accounts;

    // 1. Transfer 10.50 from Checking to Savings, view dashboard, log out, log in again.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '10.50' });
    await expect(transferPage.successMessage).toHaveText(/^Transfer of \$10\.50 complete\. Reference: TRF-\w+$/);

    await transferPage.accountsNavLink.click();
    await expect(dashboardPage.accountBalance(checking.name)).toHaveText('$2,489.50');
    await expect(dashboardPage.accountBalance(savings.name)).toHaveText('$10,010.50');

    await dashboardPage.logout();
    await loginPage.login(user.username, user.password);
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);

    // NOTE: app currently resets balances on every login (in-memory state per session); plan expects the reset.
    await expect(dashboardPage.accountBalance(checking.name)).toHaveText('$2,500.00');
    await expect(dashboardPage.accountBalance(savings.name)).toHaveText('$10,000.00');
  });
});
