// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Amount 10.505 rejected', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Enter 10.505 and submit.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '10.505' });

    await expect(transferPage.amountError).toHaveText(messages.transfer.amountDecimals);
    await expect(transferPage.formError).toHaveText(messages.transfer.formError);
    await expect(transferPage.successMessage).toBeHidden();

    // Balances unchanged
    await expect(transferPage.fromSelect.locator('option', { hasText: checking.name })).toHaveText(/\$2,500\.00/);
    await expect(transferPage.fromSelect.locator('option', { hasText: savings.name })).toHaveText(/\$10,000\.00/);
  });
});
