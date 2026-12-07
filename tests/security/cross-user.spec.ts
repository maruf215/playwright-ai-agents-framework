// spec: specs/security.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Security', () => {
  test("Another user's account is inaccessible", { tag: ['@regression'] }, async ({ loggedInPage, accountDetailsPage }) => {
    // 1. As alice request /account?id=acc-2001.
    const [bobChecking] = users.bob.accounts;
    await accountDetailsPage.goto(bobChecking.id);

    await expect(accountDetailsPage.errorAlert).toHaveText(messages.account.notFound);
    // None of bob's data is shown
    await expect(accountDetailsPage.accountNumber).toBeHidden();
    await expect(loggedInPage.locator('body')).not.toContainText(bobChecking.name);
    await expect(loggedInPage.locator('body')).not.toContainText(bobChecking.maskedNumber);
  });
});
