// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Insufficient funds', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Transfer an amount 0.01 above the from-account balance (checking 2,500.00 -> enter 2500.01).
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '2500.01' });

    await expect(transferPage.amountError).toHaveText(messages.transfer.insufficientFunds);
    await expect(transferPage.formError).toHaveText(messages.transfer.formError);
    await expect(transferPage.successMessage).toBeHidden();

    // Balances unchanged
    await expect(transferPage.fromSelect.locator('option', { hasText: checking.name })).toHaveText(/\$2,500\.00/);
    await expect(transferPage.fromSelect.locator('option', { hasText: savings.name })).toHaveText(/\$10,000\.00/);

    // Form values retained
    await expect(transferPage.fromSelect).toHaveValue(checking.id);
    await expect(transferPage.toSelect).toHaveValue(savings.id);
    await expect(transferPage.amountInput).toHaveValue('2500.01');
  });
});
