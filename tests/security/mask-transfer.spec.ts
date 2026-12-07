// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Security', () => {
  test('Account numbers masked in transfer dropdowns', { tag: ['@regression'] }, async ({ loggedInPage, transferPage }) => {
    // 1. Read from/to option text.
    await transferPage.transferNavLink.click();
    await expect(transferPage.heading).toBeVisible();
    await transferPage.fromSelect.locator('option').nth(1).waitFor({ state: 'attached' });

    for (const select of [transferPage.fromSelect, transferPage.toSelect]) {
      for (const account of users.alice.accounts) {
        await expect(select.locator('option', { hasText: account.name })).toContainText(`(${account.maskedNumber})`);
      }
      // No full account numbers (9+ digits) in any option
      await expect(select).not.toHaveText(/\d{5,}/);
    }
  });
});
