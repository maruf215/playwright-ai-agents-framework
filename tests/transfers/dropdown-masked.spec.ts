// spec: specs/transfers.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Transfers', () => {
  test('Dropdowns show masked numbers', { tag: ['@regression'] }, async ({ loggedInPage, transferPage, user }) => {
    // 1. Read option text.
    await transferPage.goto();

    for (const select of [transferPage.fromSelect, transferPage.toSelect]) {
      for (const account of user.accounts) {
        const option = select.locator('option', { hasText: account.name });
        // Only masked numbers (****NNNN) are shown, never a full account number
        await expect(option).toContainText(account.maskedNumber);
        await expect(option).toHaveText(/\(\*{4}\d{4}\)/);
        await expect(option).not.toHaveText(/\d{5,}/);
      }
    }

    await expect(transferPage.fromSelect.locator('option', { hasText: users.alice.accounts[0].name })).toContainText('****1234');
    await expect(transferPage.fromSelect.locator('option', { hasText: users.alice.accounts[1].name })).toContainText('****5678');
  });
});
