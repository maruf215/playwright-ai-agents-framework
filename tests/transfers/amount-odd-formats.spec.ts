// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  for (const value of ['1e2', '.5', '10.']) {
    test(`Odd numeric format ${value} is rejected as invalid`, { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
      test.fail(); // Known defect: misleading validation message

      // 1. Submit each value.
      await transferPage.goto();
      await transferPage.transfer({ from: checking.name, to: savings.name, amount: value });

      // NOTE: app currently shows 'Amount can have at most 2 decimal places.' for this input,
      // which is misleading; the expected message stays 'Enter a valid amount.'.
      await expect(transferPage.amountError).toHaveText(messages.transfer.amountInvalid);

      // No transfer occurs
      await expect(transferPage.successMessage).toBeHidden();
    });
  }
});
