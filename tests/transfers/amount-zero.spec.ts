// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Zero amount, 0 and 0.00', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    await transferPage.goto();

    // 1. Submit 0, then 0.00.
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '0' });
    await expect(transferPage.amountError).toHaveText(messages.transfer.amountNotPositive);

    await transferPage.transfer({ amount: '0.00' });
    await expect(transferPage.amountError).toHaveText(messages.transfer.amountNotPositive);
    await expect(transferPage.successMessage).toBeHidden();
  });
});
