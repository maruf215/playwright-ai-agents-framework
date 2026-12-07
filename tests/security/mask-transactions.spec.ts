// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Security', () => {
  test('Account numbers masked in transaction descriptions', { tag: ['@regression'] }, async ({ loggedInPage, transferPage, accountDetailsPage }) => {
    // 1. After a transfer view descriptions.
    await transferPage.goto();
    await transferPage.transfer({ from: checking.name, to: savings.name, amount: '5.00' });
    await expect(transferPage.successMessage).toBeVisible();

    await accountDetailsPage.goto(checking.id);
    await expect(accountDetailsPage.transactionRows.first()).toContainText(`Transfer to ${savings.maskedNumber}`);

    await accountDetailsPage.goto(savings.id);
    await expect(accountDetailsPage.transactionRows.first()).toContainText(`Transfer from ${checking.maskedNumber}`);
    await expect(loggedInPage.locator('body')).not.toHaveText(/\d{9,}/);
  });
});
