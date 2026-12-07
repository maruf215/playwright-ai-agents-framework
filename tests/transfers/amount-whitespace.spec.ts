// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Whitespace around amount is trimmed', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Submit ' 5 '.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: ' 5 ' });

    await expect(transferPage.successMessage).toHaveText(/^Transfer of \$5\.00 complete\. Reference: TRF-\w+$/);
  });
});
