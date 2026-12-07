// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Empty amount', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Select accounts, leave amount empty, submit.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name });

    await expect(transferPage.amountError).toHaveText(messages.transfer.amountInvalid);
    await expect(transferPage.successMessage).toBeHidden();
  });
});
