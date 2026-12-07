// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Happy path: balances update on both accounts', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, transferPage, dashboardPage }) => {
    // 1. On /transfer select Everyday Checking as from, Rainy Day Savings as to, amount 10.50, submit.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '10.50' });

    await expect(transferPage.successMessage).toHaveText(/^Transfer of \$10\.50 complete\. Reference: TRF-\w+$/);

    // Form resets
    await expect(transferPage.fromSelect).toHaveValue('');
    await expect(transferPage.toSelect).toHaveValue('');
    await expect(transferPage.amountInput).toHaveValue('');

    // Dropdown options show updated balances
    await expect(transferPage.fromSelect.locator('option', { hasText: checking.name })).toHaveText(/\$2,489\.50/);
    await expect(transferPage.fromSelect.locator('option', { hasText: savings.name })).toHaveText(/\$10,010\.50/);

    // Dashboard shows same balances
    await transferPage.accountsNavLink.click();
    await expect(dashboardPage.accountBalance(checking.name)).toHaveText('$2,489.50');
    await expect(dashboardPage.accountBalance(savings.name)).toHaveText('$10,010.50');
  });
});
