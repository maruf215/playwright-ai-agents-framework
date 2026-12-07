// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Negative amount', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Submit -5.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '-5' });

    await expect(transferPage.amountError).toHaveText(messages.transfer.amountNotPositive);
    await expect(transferPage.successMessage).toBeHidden();
  });
});
