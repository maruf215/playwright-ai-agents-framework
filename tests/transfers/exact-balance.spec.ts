// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Transfer of the exact full balance succeeds', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Transfer an amount equal to the from-account balance.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '2500.00' });

    await expect(transferPage.successMessage).toHaveText(/^Transfer of \$2,500\.00 complete\. Reference: TRF-\w+$/);

    // Source balance is $0.00
    await expect(transferPage.fromSelect.locator('option', { hasText: checking.name })).toHaveText(/\$0\.00/);
    await expect(transferPage.fromSelect.locator('option', { hasText: savings.name })).toHaveText(/\$12,500\.00/);
  });
});
