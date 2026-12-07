// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.use({ user: users.bob });

const [checking, savings] = users.bob.accounts;

test.describe('Transfers', () => {
  test('Bob transfer with his own balances', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. As bob transfer 150.76 from Main Checking.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '150.76' });

    await expect(transferPage.amountError).toHaveText(messages.transfer.insufficientFunds);
    await expect(transferPage.successMessage).toBeHidden();

    // 150.75 succeeds
    await transferPage.transfer({ amount: '150.75' });

    await expect(transferPage.successMessage).toHaveText(/^Transfer of \$150\.75 complete\. Reference: TRF-\w+$/);
    await expect(transferPage.fromSelect.locator('option', { hasText: checking.name })).toHaveText(/\$0\.00/);
    await expect(transferPage.fromSelect.locator('option', { hasText: savings.name })).toHaveText(/\$950\.75/);
  });
});
