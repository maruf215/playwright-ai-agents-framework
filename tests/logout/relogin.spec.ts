// spec: specs/logout.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Logout', () => {
  test('Login again after logout starts fresh session', { tag: ['@regression'] }, async ({ loggedInPage, transferPage, loginPage, dashboardPage }) => {
    const [checking, savings] = users.alice.accounts;

    // 1. Transfer, log out, log in again.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '100' });
    await expect(transferPage.successMessage).toBeVisible();

    await transferPage.logout();
    await expect(loggedInPage).toHaveURL(/\/login\?loggedOut=1$/);

    await loginPage.login(users.alice.username, users.alice.password);

    // Dashboard works and balances are reset to the seed values.
    await expect(loggedInPage).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.welcomeName).toHaveText(users.alice.fullName);
    await expect(dashboardPage.accountBalance(checking.name)).toHaveText('$2,500.00');
    await expect(dashboardPage.accountBalance(savings.name)).toHaveText('$10,000.00');
  });
});
