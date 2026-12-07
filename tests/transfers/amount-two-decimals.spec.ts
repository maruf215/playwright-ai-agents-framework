// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Amount 10.50 accepted', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Transfer 10.50.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '10.50' });

    await expect(transferPage.successMessage).toHaveText(/^Transfer of \$10\.50 complete\. Reference: TRF-\w+$/);
  });
});
