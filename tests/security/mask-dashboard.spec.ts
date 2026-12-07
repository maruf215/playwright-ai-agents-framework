// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

const [checking, savings] = users.alice.accounts;

test.describe('Security', () => {
  test('Account numbers masked on dashboard', { tag: ['@smoke', '@regression'] }, async ({ loggedInPage, dashboardPage }) => {
    // 1. View /dashboard as alice.
    await dashboardPage.goto();
    await expect(dashboardPage.accountRows).toHaveCount(users.alice.accounts.length);

    await expect(dashboardPage.accountNumber(checking.name)).toHaveText(checking.maskedNumber);
    await expect(dashboardPage.accountNumber(savings.name)).toHaveText(savings.maskedNumber);

    // No 9+ digit sequence in page text
    await expect(loggedInPage.locator('body')).not.toHaveText(/\d{9,}/);
  });
});
