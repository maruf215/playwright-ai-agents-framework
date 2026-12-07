// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

const [checking] = users.alice.accounts;

test.describe('Transfers', () => {
  test('Same account rejected', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Select the same account for from and to, amount 5, submit.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: checking.name, amount: '5' });

    await expect(transferPage.toError).toHaveText(messages.transfer.sameAccount);

    // No transfer
    await expect(transferPage.successMessage).toBeHidden();
    await expect(transferPage.fromSelect.locator('option', { hasText: checking.name })).toHaveText(/\$2,500\.00/);
  });
});
